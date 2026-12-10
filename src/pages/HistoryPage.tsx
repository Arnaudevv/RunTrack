import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import type { Run } from '../data/models';
import { formatDistance, formatPace, formatTime } from '../data/format';
import { getActiveSeconds } from '../data/timer';
import RouteMap from '../components/RouteMap';
import runTrackLogo from '../assets/app-header-logo.png';
import './HistoryPage.css';

interface HistoryPageProps {
  runs: Run[];
}

interface HistoryPhotoProps {
  path: string;
}

function HistoryPhoto({ path }: HistoryPhotoProps): ReactElement {
  const [source, setSource] = useState('');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setSource('');
    setHasError(false);

    void Filesystem.getUri({ path, directory: Directory.Data })
      .then(({ uri }) => {
        if (isCurrent) {
          setSource(Capacitor.convertFileSrc(uri));
        }
      })
      .catch(() => {
        if (isCurrent) {
          setHasError(true);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [path]);

  if (hasError) {
    return <p className="history-photo-error">No s’ha pogut carregar la foto.</p>;
  }

  if (!source) {
    return <p className="history-photo-loading">Carregant foto...</p>;
  }

  return (
    <img
      className="history-photo"
      src={source}
      alt="Foto de la sortida"
      onError={() => setHasError(true)}
    />
  );
}

const HistoryPage = ({ runs }: HistoryPageProps): ReactElement => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle slot="start">Historial</IonTitle>
        <img className="app-header-logo" slot="end" src={runTrackLogo} alt="Logotip RunTrack" />
      </IonToolbar>
    </IonHeader>
    <IonContent className="history-content">
      <div className="history-intro">
        <p className="eyebrow">HISTÒRIC</p>
        <h1>Les teves sortides</h1>
      </div>
      {runs.length === 0 ? (
        <div className="empty-state">
          <h2>Encara no tens sortides</h2>
          <p>Quan acabis una carrera, apareixerà aquí.</p>
        </div>
      ) : (
        <div>
          <p className="history-count">{runs.length} sortides registrades</p>
          {[...runs].reverse().map(run => {
            const isExpanded = expandedId === run.id;
            const endTime = run.endTime ? new Date(run.endTime).getTime() : Date.now();
            const runSeconds = getActiveSeconds(
              { startTime: run.startTime, pausedSeconds: run.pausedSeconds, pausedAt: null },
              endTime,
            );

            return (
              <IonCard
                className={`history-card${isExpanded ? ' is-expanded' : ''}`}
                key={run.id}
                onClick={() => setExpandedId(isExpanded ? null : run.id)}
              >
                <IonCardHeader>
                  <div className="history-heading">
                    <IonCardTitle>{run.name}</IonCardTitle>
                    <IonBadge className="history-status">{run.status === 'finished' ? 'Finalitzada' : 'Activa'}</IonBadge>
                  </div>
                </IonCardHeader>
                <IonCardContent>
                  <p className="history-date">
                    {new Date(run.startTime).toLocaleString('ca-ES', { dateStyle: 'short', timeStyle: 'short' })}
                  </p>
                  <div className="history-metrics">
                    <span>{formatDistance(run.distanceMeters)} km</span>
                    <span>{formatTime(runSeconds)}</span>
                    <span>{formatPace(run.distanceMeters, runSeconds)} min/km</span>
                  </div>
                  {run.weather && (
                    <p className="history-weather">
                      {run.weather.temperature} °C · Vent {run.weather.windSpeed} km/h
                    </p>
                  )}
                  {isExpanded && (
                    <div className="history-details">
                      <RouteMap points={run.points} photos={run.photos} />
                      {run.photos.length > 0 && (
                        <div className="history-photos">
                          {run.photos.map(photo => (
                            <HistoryPhoto key={photo.path} path={photo.path} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </IonCardContent>
              </IonCard>
            );
          })}
        </div>
      )}
    </IonContent>
  </IonPage>
  );
};

export default HistoryPage;
