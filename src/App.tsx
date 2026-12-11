import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonToast,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import { fitnessOutline, timeOutline, statsChartOutline } from 'ionicons/icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Directory, Filesystem } from '@capacitor/filesystem';
import RunPage from './pages/RunPage';
import HistoryPage from './pages/HistoryPage';
import SummaryPage from './pages/SummaryPage';
import type { Run } from './data/models';
import { getDistanceIncrease } from './data/geo';
import { formatPace, formatTime } from './data/format';
import { getActiveSeconds, recoverRunFromCheckpoint } from './data/timer';
import type { RunCheckpoint } from './data/timer';
import { getWeather } from './services/weather';
import { getRunName } from './services/location';
import runTrackLogo from './assets/runtrack-logo.jpeg';
import './App.css';
import './LoadingScreen.css';

interface LocationError {
  code?: string;
  message?: string;
}

interface LocationPoint {
  latitude: number;
  longitude: number;
  accuracy: number;
  time: number;
}

interface BackgroundGeolocationPlugin {
  addWatcher(
    options: {
      backgroundMessage: string;
      backgroundTitle: string;
      requestPermissions: boolean;
      stale: boolean;
      distanceFilter: number;
    },
    callback: (location: LocationPoint | null, error?: LocationError) => void,
  ): Promise<string>;
  removeWatcher(options: { id: string }): Promise<void>;
  openSettings(): Promise<void>;
}

const BackgroundGeolocation = registerPlugin<BackgroundGeolocationPlugin>(
  'BackgroundGeolocation',
);

function App(): ReactElement {
  const [runs, setRuns] = useState<Run[]>(() => {
    const saved = localStorage.getItem('runtrack-runs');
    if (!saved) {
      return [];
    }

    try {
      const restoredRuns = JSON.parse(saved) as Run[];
      const savedCheckpoint = localStorage.getItem('runtrack-active-checkpoint');
      let checkpoint: RunCheckpoint | null = null;
      if (savedCheckpoint) {
        try {
          checkpoint = JSON.parse(savedCheckpoint) as RunCheckpoint;
        } catch (error) {
          console.error('Could not restore the active run time checkpoint.', error);
        }
      }
      const nowMs = Date.now();
      return restoredRuns.map(run => recoverRunFromCheckpoint(run, checkpoint, nowMs));
    } catch {
      return [];
    }
  });
  const [now, setNow] = useState(() => Date.now());
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [minimumSplashTimePassed, setMinimumSplashTimePassed] = useState(false);
  const [splashLogoLoaded, setSplashLogoLoaded] = useState(false);
  const watcherId = useRef<string | null>(null);
  const watcherGeneration = useRef(0);
  const notificationFailureReported = useRef(false);
  const notificationPermissionRunId = useRef<string | null>(null);
  const notificationPermissionPromise = useRef<Promise<void> | null>(null);

  useEffect(() => {
    localStorage.setItem('runtrack-runs', JSON.stringify(runs));
  }, [runs]);

  useEffect(() => {
    const activeRun = runs.find(run => run.status === 'running');
    if (!activeRun) {
      localStorage.removeItem('runtrack-active-checkpoint');
      return;
    }

    localStorage.setItem('runtrack-active-checkpoint', JSON.stringify({
      runId: activeRun.id,
      activeSeconds: getActiveSeconds(activeRun, now),
    } satisfies RunCheckpoint));
  }, [runs, now]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setMinimumSplashTimePassed(true), 2000);
    return () => window.clearTimeout(timeout);
  }, []);

  const stopLocationWatcher = useCallback(() => {
    watcherGeneration.current += 1;
    const currentWatcherId = watcherId.current;
    watcherId.current = null;
    if (currentWatcherId) {
      void BackgroundGeolocation.removeWatcher({ id: currentWatcherId }).catch(() => undefined);
    }
  }, []);

  const reportNotificationFailure = useCallback(() => {
    if (notificationFailureReported.current) {
      return;
    }
    notificationFailureReported.current = true;
    setToastMessage('No s’ha pogut programar una notificació. La sortida continua enregistrant-se.');
    setShowToast(true);
  }, []);

  const scheduleNotification = useCallback((notification: {
    id: number;
    title: string;
    body: string;
  }) => {
    void LocalNotifications.schedule({ notifications: [notification] })
      .catch(reportNotificationFailure);
  }, [reportNotificationFailure]);

  const requestNotificationPermission = useCallback(async () => {
    try {
      const notificationPermission = await LocalNotifications.checkPermissions();
      if (notificationPermission.display !== 'granted') {
        const requestedPermission = await LocalNotifications.requestPermissions();
        if (requestedPermission.display !== 'granted') {
          notificationFailureReported.current = true;
          setToastMessage('Les notificacions estan desactivades; la sortida es continuarà enregistrant.');
          setShowToast(true);
        }
      }
    } catch {
      notificationFailureReported.current = true;
      setToastMessage('No s’han pogut activar les notificacions; la sortida es continuarà enregistrant.');
      setShowToast(true);
    }
  }, []);

  const startLocationWatcher = useCallback(async (
    runId: string,
    startsNewSegment: boolean,
  ) => {
    const generation = ++watcherGeneration.current;
    let firstPointStartsSegment = startsNewSegment;

    try {
      const newWatcherId = await BackgroundGeolocation.addWatcher(
        {
          backgroundMessage: 'Gravant ruta',
          backgroundTitle: 'RunTrack',
          requestPermissions: true,
          stale: false,
          distanceFilter: 10,
        },
        (location, error) => {
          if (generation !== watcherGeneration.current) {
            return;
          }

          if (error) {
            if (error.code === 'NOT_AUTHORIZED') {
              setToastMessage('Ubicació denegada. Pots activar-la després als ajustos del dispositiu.');
              setShowToast(true);
              stopLocationWatcher();
            }
            return;
          }
          if (!location || location.accuracy > 30) {
            return;
          }

          const point: Run['points'][number] = {
            lat: location.latitude,
            lng: location.longitude,
            time: new Date(location.time).toISOString(),
            accuracy: location.accuracy,
            ...(firstPointStartsSegment ? { startsNewSegment: true } : {}),
          };
          firstPointStartsSegment = false;

          setRuns(previous => previous.map(run => {
            if (run.id !== runId || run.status !== 'running') {
              return run;
            }

            const previousPoint = run.points[run.points.length - 1];
            const shouldResolveRunDetails = run.points.length === 0 && !run.nameResolved;
            if (shouldResolveRunDetails) {
              void Promise.all([
                getRunName(location.latitude, location.longitude),
                getWeather(location.latitude, location.longitude),
              ]).then(([name, weather]) => {
                setRuns(previousRuns => previousRuns.map(previousRun =>
                  previousRun.id === run.id
                    ? { ...previousRun, name, weather, weatherResolved: true }
                    : previousRun,
                ));
              });
            }

            const distanceIncrease = getDistanceIncrease(previousPoint, point);
            if (distanceIncrease === null) {
              return run;
            }

            const distanceMeters = run.distanceMeters + distanceIncrease;
            const kilometer = Math.floor(distanceMeters / 1000);
            if (kilometer > (run.notifiedKilometers ?? 0)) {
              const activeSeconds = getActiveSeconds(run, Date.now());
              scheduleNotification({
                id: 1000 + kilometer,
                title: `${kilometer} km completat`,
                body: `Temps actiu: ${formatTime(activeSeconds)} · Ritme: ${formatPace(distanceMeters, activeSeconds)} min/km`,
              });
            }

            return {
              ...run,
              distanceMeters,
              notifiedKilometers: kilometer,
              nameResolved: run.nameResolved || shouldResolveRunDetails,
              points: [...run.points, point],
            };
          }));
        },
      );

      if (generation !== watcherGeneration.current) {
        void BackgroundGeolocation.removeWatcher({ id: newWatcherId }).catch(() => undefined);
        return;
      }
      watcherId.current = newWatcherId;
    } catch {
      if (generation === watcherGeneration.current) {
        setToastMessage('No s’ha pogut iniciar la ubicació; la sortida continuarà sense ruta.');
        setShowToast(true);
      }
    }
  }, [scheduleNotification, stopLocationWatcher]);

  const trackingRun = runs.find(run => run.status !== 'finished');
  const trackingRunId = trackingRun?.id ?? null;
  const trackingRunStatus = trackingRun?.status;

  useEffect(() => {
    let isCurrent = true;
    if (trackingRunId && trackingRunStatus === 'running') {
      const waitsForNotificationPermission =
        notificationPermissionRunId.current === trackingRunId;
      void (async () => {
        if (waitsForNotificationPermission && notificationPermissionPromise.current) {
          await notificationPermissionPromise.current;
        }
        if (!isCurrent) {
          return;
        }
        if (waitsForNotificationPermission) {
          notificationPermissionRunId.current = null;
          notificationPermissionPromise.current = null;
        }
        await startLocationWatcher(trackingRunId, (trackingRun?.points.length ?? 0) > 0);
      })();
    } else {
      stopLocationWatcher();
    }
    return () => {
      isCurrent = false;
      stopLocationWatcher();
    };
  }, [trackingRunId, trackingRunStatus, startLocationWatcher, stopLocationWatcher]);

  const startRun = () => {
    if (runs.some(run => run.status !== 'finished')) {
      setToastMessage('Només es pot tenir una sortida activa alhora.');
      setShowToast(true);
      return;
    }

    const startTime = new Date().toISOString();
    const newRunId = `run-${Date.now()}`;
    notificationFailureReported.current = false;
    notificationPermissionRunId.current = newRunId;
    notificationPermissionPromise.current = requestNotificationPermission();
    setToastMessage('S’està iniciant la sortida.');
    setRuns(previous => [
      ...previous,
      {
        id: newRunId,
        name: 'Sortida sense nom',
        startTime,
        endTime: null,
        pausedSeconds: 0,
        pausedAt: null,
        status: 'running',
        distanceMeters: 0,
        weather: null,
        weatherResolved: false,
        points: [],
        photos: [],
        notifiedKilometers: 0,
        nameResolved: false,
      },
    ]);

    setShowToast(true);
  };

  const pauseRun = (runId: string) => {
    const pausedAt = new Date().toISOString();
    setRuns(previous => previous.map(run =>
      run.id === runId ? { ...run, status: 'paused', pausedAt } : run,
    ));
  };

  const resumeRun = (runId: string) => {
    setRuns(previous => previous.map(run => {
      if (run.id !== runId || !run.pausedAt) {
        return run;
      }

      const pauseDuration = Math.max(
        0,
        Math.floor((Date.now() - new Date(run.pausedAt).getTime()) / 1000),
      );
      return {
        ...run,
        status: 'running',
        pausedSeconds: run.pausedSeconds + pauseDuration,
        pausedAt: null,
      };
    }));
  };

  const stopRun = (runId: string) => {
    const endTime = new Date().toISOString();
    setRuns(previous => previous.map(run => {
      if (run.id !== runId) {
        return run;
      }

      let pausedSeconds = run.pausedSeconds;
      if (run.pausedAt) {
        pausedSeconds += Math.max(
          0,
          Math.floor((Date.now() - new Date(run.pausedAt).getTime()) / 1000),
        );
      }

      const finishedRun: Run = {
        ...run,
        status: 'finished',
        endTime,
        pausedSeconds,
        pausedAt: null,
      };
      const activeSeconds = getActiveSeconds(finishedRun, Date.now());
      scheduleNotification({
        id: 2000,
        title: 'Sortida finalitzada',
        body: `${(finishedRun.distanceMeters / 1000).toFixed(2)} km · ${formatTime(activeSeconds)} · ${formatPace(finishedRun.distanceMeters, activeSeconds)} min/km`,
      });
      return finishedRun;
    }));

  };

  const takePhoto = () => {
    void (async () => {
      try {
        const permission = await Camera.checkPermissions();
        if (permission.camera !== 'granted') {
          await Camera.requestPermissions();
        }

        const photo = await Camera.getPhoto({
          resultType: CameraResultType.Base64,
          source: CameraSource.Camera,
          quality: 85,
        });
        if (!photo.base64String) {
          setToastMessage('No s’ha pogut obtenir la foto.');
          setShowToast(true);
          return;
        }

        const activeRun = runs.find(run => run.status !== 'finished');
        if (!activeRun) {
          setToastMessage('Inicia una sortida abans de fer una foto.');
          setShowToast(true);
          return;
        }

        const path = `photos/${Date.now()}.jpg`;
        await Filesystem.writeFile({
          path,
          data: photo.base64String,
          directory: Directory.Data,
          recursive: true,
        });

        const lastPoint = activeRun.points[activeRun.points.length - 1];
        setRuns(previous => previous.map(run =>
          run.id === activeRun.id
            ? {
                ...run,
                photos: [
                  ...run.photos,
                  {
                    path,
                    lat: lastPoint?.lat ?? 0,
                    lng: lastPoint?.lng ?? 0,
                    time: new Date().toISOString(),
                  },
                ],
              }
            : run,
        ));
        setToastMessage('Foto desada a la sortida.');
        setShowToast(true);
      } catch (error) {
        const detail = error instanceof Error ? error.message : 'Error desconegut';
        setToastMessage(`No s’ha pogut fer o desar la foto: ${detail}`);
        setShowToast(true);
      }
    })();
  };

  const deleteRun = async (runId: string) => {
    const runToDelete = runs.find(run => run.id === runId);
    if (!runToDelete) {
      return;
    }

    if (runToDelete.status !== 'finished') {
      setToastMessage('Atura la sortida abans d’eliminar-la de l’historial.');
      setShowToast(true);
      return;
    }

    setRuns(previous => previous.filter(run => run.id !== runId));
    const photoDeletionResults = await Promise.allSettled(
      runToDelete.photos.map(photo =>
        Filesystem.deleteFile({ path: photo.path, directory: Directory.Data }),
      ),
    );
    const failedPhotoDeletions = photoDeletionResults.filter(
      result => result.status === 'rejected',
    ).length;

    setToastMessage(
      failedPhotoDeletions > 0
        ? `Sortida eliminada, però no s’han pogut esborrar ${failedPhotoDeletions} fotos.`
        : 'Sortida eliminada.',
    );
    setShowToast(true);
  };

  return (
    <IonApp>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route exact path="/run" render={() => (
              <RunPage
                runs={runs}
                now={now}
                onStart={startRun}
                onPause={pauseRun}
                onResume={resumeRun}
                onStop={stopRun}
                onTakePhoto={takePhoto}
              />
            )} />
            <Route exact path="/history" render={() => (
              <HistoryPage runs={runs} onDeleteRun={deleteRun} />
            )} />
            <Route exact path="/summary" render={() => <SummaryPage runs={runs} />} />
            <Route exact path="/">
              <Redirect to="/run" />
            </Route>
          </IonRouterOutlet>

          <IonTabBar slot="bottom">
            <IonTabButton tab="run" href="/run">
              <IonIcon icon={fitnessOutline} />
              <IonLabel>Córrer</IonLabel>
            </IonTabButton>
            <IonTabButton tab="history" href="/history">
              <IonIcon icon={timeOutline} />
              <IonLabel>Historial</IonLabel>
            </IonTabButton>
            <IonTabButton tab="summary" href="/summary">
              <IonIcon icon={statsChartOutline} />
              <IonLabel>Resum</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
      {!(minimumSplashTimePassed && splashLogoLoaded) && (
        <div className="loading-screen" role="status" aria-label="Carregant RunTrack">
          <img
            className="loading-screen-logo"
            src={runTrackLogo}
            alt=""
            onLoad={() => setSplashLogoLoaded(true)}
            onError={() => setSplashLogoLoaded(true)}
          />
          <p className="loading-screen-title">RunTrack</p>
        </div>
      )}
      <IonToast
        isOpen={showToast}
        message={toastMessage}
        duration={2500}
        onDidDismiss={() => setShowToast(false)}
      />
    </IonApp>
  );
}

export default App;
