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
import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Directory, Filesystem } from '@capacitor/filesystem';
import RunPage from './pages/RunPage';
import HistoryPage from './pages/HistoryPage';
import SummaryPage from './pages/SummaryPage';
import type { Run } from './data/models';
import { haversineMeters } from './data/geo';
import { formatPace, formatTime } from './data/format';
import { getActiveSeconds } from './data/timer';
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
      return JSON.parse(saved) as Run[];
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

  useEffect(() => {
    localStorage.setItem('runtrack-runs', JSON.stringify(runs));
  }, [runs]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setMinimumSplashTimePassed(true), 2000);
    return () => window.clearTimeout(timeout);
  }, []);

  const startRun = () => {
    if (runs.some(run => run.status !== 'finished')) {
      setToastMessage('Només es pot tenir una sortida activa alhora.');
      setShowToast(true);
      return;
    }

    const startTime = new Date().toISOString();
    const newRunId = `run-${Date.now()}`;
    setToastMessage('Necessitem la ubicació per gravar la ruta i les notificacions per als quilòmetres.');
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
        points: [],
        photos: [],
        notifiedKilometers: 0,
        nameResolved: false,
      },
    ]);

    setShowToast(true);
    void (async () => {
      try {
        const notificationPermission = await LocalNotifications.checkPermissions();
        if (notificationPermission.display !== 'granted') {
          await LocalNotifications.requestPermissions();
        }

        watcherId.current = await BackgroundGeolocation.addWatcher(
          {
            backgroundMessage: 'Gravant ruta',
            backgroundTitle: 'RunTrack',
            requestPermissions: true,
            stale: false,
            distanceFilter: 10,
          },
          (location, error) => {
            if (error) {
              if (error.code === 'NOT_AUTHORIZED') {
                setToastMessage('Ubicació denegada. Pots activar-la després als ajustos del dispositiu.');
                setShowToast(true);
              }
              return;
            }
            if (!location || location.accuracy > 30) {
              return;
            }

            setRuns(previous => previous.map(run => {
              if (run.id !== newRunId || run.status !== 'running') {
                return run;
              }

              const previousPoint = run.points[run.points.length - 1];
              const shouldResolveName = run.points.length === 0 && !run.nameResolved;
              if (shouldResolveName) {
                void Promise.all([
                  getRunName(location.latitude, location.longitude),
                  getWeather(location.latitude, location.longitude),
                ]).then(([name, weather]) => {
                  setRuns(previousRuns => previousRuns.map(previousRun =>
                    previousRun.id === run.id
                      ? { ...previousRun, name, weather }
                      : previousRun,
                  ));
                });
              }

              let distanceIncrease = 0;
              if (previousPoint) {
                distanceIncrease = haversineMeters(
                  previousPoint.lat,
                  previousPoint.lng,
                  location.latitude,
                  location.longitude,
                );
                const elapsedSeconds = Math.max(
                  1,
                  (location.time - new Date(previousPoint.time).getTime()) / 1000,
                );
                if (distanceIncrease / elapsedSeconds > 15) {
                  return run;
                }
              }

              if (previousPoint && distanceIncrease < 0.5) {
                return run;
              }

              const distanceMeters = run.distanceMeters + distanceIncrease;
              const kilometer = Math.floor(distanceMeters / 1000);
              if (kilometer > (run.notifiedKilometers ?? 0)) {
                const activeSeconds = getActiveSeconds(run, Date.now());
                void LocalNotifications.schedule({
                  notifications: [{
                    id: 1000 + kilometer,
                    title: `${kilometer} km completat`,
                    body: `Temps actiu: ${formatTime(activeSeconds)} · Ritme: ${formatPace(distanceMeters, activeSeconds)} min/km`,
                  }],
                }).catch(() => undefined);
              }

              return {
                ...run,
                distanceMeters,
                notifiedKilometers: kilometer,
                nameResolved: run.nameResolved || run.points.length === 0,
                points: [
                  ...run.points,
                  {
                    lat: location.latitude,
                    lng: location.longitude,
                    time: new Date(location.time).toISOString(),
                    accuracy: location.accuracy,
                  },
                ],
              };
            }));
          },
        );
      } catch {
        setToastMessage('No s’ha pogut iniciar l’ubicació; la sortida continuarà sense ruta.');
        setShowToast(true);
      }
    })();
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
      void LocalNotifications.schedule({
        notifications: [{
          id: 2000,
          title: 'Sortida finalitzada',
          body: `${(finishedRun.distanceMeters / 1000).toFixed(2)} km · ${formatTime(activeSeconds)} · ${formatPace(finishedRun.distanceMeters, activeSeconds)} min/km`,
        }],
      }).catch(() => undefined);
      return finishedRun;
    }));

    if (watcherId.current) {
      void BackgroundGeolocation.removeWatcher({ id: watcherId.current }).catch(() => undefined);
      watcherId.current = null;
    }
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
