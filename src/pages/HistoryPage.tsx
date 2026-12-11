import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonButton,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import type { Run } from '../data/models';
import { formatDistance, formatPace, formatTime } from '../data/format';
import { getActiveSeconds } from '../data/timer';
import RouteMap from '../components/RouteMap';
import runTrackLogo from '../assets/app-header-logo.png';
import './HistoryPage.css';

interface HistoryPageProps {
  runs: Run[];
  onDeleteRun: (runId: string) => Promise<void>;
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

const HistoryPage = ({ runs, onDeleteRun }: HistoryPageProps): ReactElement => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Run | null>(null);
  const deleteButtonRefs = useRef(new Map<string, HTMLIonButtonElement>());
  const deleteDialogRef = useRef<HTMLDivElement | null>(null);

  const confirmDeletion = async () => {
    if (!deleteTarget) {
      return;
    }

    await onDeleteRun(deleteTarget.id);
    setExpandedId(null);
    setDeleteTarget(null);
  };

  const cancelDeletion = () => {
    const targetId = deleteTarget?.id;
    setDeleteTarget(null);
    if (targetId) {
      window.requestAnimationFrame(() => {
        deleteButtonRefs.current.get(targetId)?.focus();
      });
    }
  };

  useEffect(() => {
    if (!deleteTarget) {
      return;
    }

    const dialog = deleteDialogRef.current;
    const buttons = dialog?.querySelectorAll<HTMLIonButtonElement>('ion-button:not([disabled])');
    const firstButton = buttons?.[0];
    const lastButton = buttons?.[buttons.length - 1];
    firstButton?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelDeletion();
        return;
      }
      if (event.key !== 'Tab' || !firstButton || !lastButton) {
        return;
      }
      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [deleteTarget]);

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
              {
                startTime: run.startTime,
                pausedSeconds: run.pausedSeconds,
                pausedAt: run.status === 'paused' ? run.pausedAt : null,
              },
              endTime,
            );

            return (
              <IonCard
                className={`history-card${isExpanded ? ' is-expanded' : ''}`}
                key={run.id}
              >
                <button
                  type="button"
                  className="history-card-toggle"
                  aria-expanded={isExpanded}
                  aria-controls={isExpanded ? `history-details-${run.id}` : undefined}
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
                  </IonCardContent>
                </button>
                {isExpanded && (
                  <IonCardContent id={`history-details-${run.id}`} className="history-expanded-content">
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
                  </IonCardContent>
                )}
                {isExpanded && run.status === 'finished' && (
                  <IonButton
                    ref={element => {
                      if (element) {
                        deleteButtonRefs.current.set(run.id, element);
                      } else {
                        deleteButtonRefs.current.delete(run.id);
                      }
                    }}
                    className="history-delete-button"
                    color="danger"
                    expand="block"
                    onClick={() => setDeleteTarget(run)}
                  >
                    Eliminar
                  </IonButton>
                )}
              </IonCard>
            );
          })}
        </div>
      )}
      {deleteTarget && (
        <div className="history-modal-backdrop">
          <div
            className="history-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-delete-title"
            aria-describedby="history-delete-description"
            ref={deleteDialogRef}
          >
            <h2 id="history-delete-title">Eliminar sortida?</h2>
            <p id="history-delete-description">
              S’eliminarà «{deleteTarget.name}» i les seves fotos. Aquesta acció no es pot desfer.
            </p>
            <div className="history-modal-actions">
              <IonButton
                className="history-modal-button"
                fill="outline"
                onClick={cancelDeletion}
              >
                Cancel·lar
              </IonButton>
              <IonButton
                className="history-modal-button"
                color="danger"
                onClick={() => void confirmDeletion()}
              >
                Eliminar
              </IonButton>
            </div>
          </div>
        </div>
      )}
    </IonContent>
  </IonPage>
  );
};

export default HistoryPage;
