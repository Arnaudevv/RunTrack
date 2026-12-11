import {
  IonBadge,
  IonButton,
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
import type { ReactElement } from 'react';
import type { Run } from '../data/models';
import { formatDistance, formatPace, formatTime } from '../data/format';
import { getActiveSeconds } from '../data/timer';
import RouteMap from '../components/RouteMap';
import runTrackLogo from '../assets/app-header-logo.png';
import './RunPage.css';

interface RunPageProps {
  runs: Run[];
  now: number;
  onStart: () => void;
  onPause: (runId: string) => void;
  onResume: (runId: string) => void;
  onStop: (runId: string) => void;
  onTakePhoto: () => void;
}

function RunPage({ runs, now, onStart, onPause, onResume, onStop, onTakePhoto }: RunPageProps): ReactElement {
  const activeRun = runs.find(run => run.status !== 'finished');
  const activeSeconds = activeRun ? getActiveSeconds(activeRun, now) : 0;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle slot="start">Córrer</IonTitle>
          <img className="app-header-logo" slot="end" src={runTrackLogo} alt="Logotip RunTrack" />
        </IonToolbar>
      </IonHeader>
      <IonContent className="run-content">
        <div className="run-intro">
          <p className="eyebrow">CÓRRER</p>
          <h1>Nova sortida</h1>
        </div>

        {!activeRun ? (
          <div className="empty-state">
            <h2>Preparat per sortir</h2>
            <p>Prem Iniciar quan vulguis començar l'enregistrament.</p>
          </div>
        ) : (
          <IonCard className="run-card">
            <IonCardHeader>
              <div className="run-heading">
                <IonCardTitle>{activeRun.name}</IonCardTitle>
                <span className={`run-status is-${activeRun.status}`}>
                  {activeRun.status === 'running' ? 'En curs' : 'En pausa'}
                </span>
              </div>
            </IonCardHeader>
            <IonCardContent>
              <div className="run-badges">
                <IonBadge className="run-weather">
                  {activeRun.weather
                    ? `${activeRun.weather.temperature} °C · Vent ${activeRun.weather.windSpeed} km/h`
                    : activeRun.weatherResolved === false
                      ? activeRun.points.length === 0 ? 'Esperant ubicació' : 'Carregant temps...'
                      : 'Temps no disponible'}
                </IonBadge>
              </div>
              <p className="run-time-caption">Temps actiu</p>
              <p className="run-time-value" aria-live="off">{formatTime(activeSeconds)}</p>
              <div className="run-metrics">
                <div>
                  <p className="run-metric-value">{formatDistance(activeRun.distanceMeters)} km</p>
                  <p className="run-metric-label">Distància</p>
                </div>
                <div>
                  <p className="run-metric-value">{formatPace(activeRun.distanceMeters, activeSeconds)} min/km</p>
                  <p className="run-metric-label">Ritme mitjà</p>
                </div>
              </div>
              <IonButton className="run-photo-button" onClick={onTakePhoto}>
                Fer foto 📷
              </IonButton>
              <RouteMap points={activeRun.points} live />
              <div className="run-actions">
                {activeRun.status === 'running' ? (
                  <IonButton className="run-button" size="large" onClick={() => onPause(activeRun.id)}>
                    Pausar
                  </IonButton>
                ) : (
                  <IonButton className="run-button" size="large" onClick={() => onResume(activeRun.id)}>
                    Reprendre
                  </IonButton>
                )}
                <IonButton className="run-button" size="large" color="danger" onClick={() => onStop(activeRun.id)}>
                  Aturar
                </IonButton>
              </div>
            </IonCardContent>
          </IonCard>
        )}

        {!activeRun && (
          <IonButton className="run-start-button" onClick={onStart}>
            Iniciar
          </IonButton>
        )}
      </IonContent>
    </IonPage>
  );
}

export default RunPage;
