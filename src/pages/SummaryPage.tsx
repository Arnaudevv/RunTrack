import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { useMemo } from 'react';
import type { ReactElement } from 'react';
import type { Run } from '../data/models';
import { formatDistance, formatPace, formatTime } from '../data/format';
import { getActiveSeconds } from '../data/timer';
import runTrackLogo from '../assets/app-header-logo.png';
import './SummaryPage.css';

interface SummaryPageProps {
  runs: Run[];
}

const SummaryPage = ({ runs }: SummaryPageProps): ReactElement => {
  const summary = useMemo(() => {
    const finishedRuns = runs.filter(run => run.status === 'finished');
    const totalDistance = finishedRuns.reduce((total, run) => total + run.distanceMeters, 0);
    const totalSeconds = finishedRuns.reduce((total, run) => {
      const endTime = run.endTime ? new Date(run.endTime).getTime() : Date.now();
      return total + getActiveSeconds(
        { startTime: run.startTime, pausedSeconds: run.pausedSeconds, pausedAt: null },
        endTime,
      );
    }, 0);

    const paces = finishedRuns
      .map(run => {
        const endTime = run.endTime ? new Date(run.endTime).getTime() : Date.now();
        const activeSeconds = getActiveSeconds(
          { startTime: run.startTime, pausedSeconds: run.pausedSeconds, pausedAt: null },
          endTime,
        );
        if (run.distanceMeters <= 0 || activeSeconds <= 0) {
          return null;
        }
        return activeSeconds / (run.distanceMeters / 1000);
      })
      .filter((pace): pace is number => pace !== null);
    const averagePace = paces.length > 0
      ? paces.reduce((total, pace) => total + pace, 0) / paces.length
      : 0;
    const bestPace = paces.length > 0 ? Math.min(...paces) : 0;

    return { finishedRuns, totalDistance, totalSeconds, averagePace, bestPace };
  }, [runs]);

  return (
    <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle slot="start">Resum</IonTitle>
        <img className="app-header-logo" slot="end" src={runTrackLogo} alt="Logotip RunTrack" />
      </IonToolbar>
    </IonHeader>
    <IonContent className="summary-content">
      <div className="summary-intro">
        <p className="eyebrow">RESUM</p>
        <h1>El teu progrés</h1>
      </div>
      {summary.finishedRuns.length === 0 ? (
        <div className="empty-state">
          <h2>Sense dades encara</h2>
          <p>Les estadístiques apareixeran després de la primera sortida.</p>
        </div>
      ) : (
        <div className="summary-grid">
          <div className="summary-card"><strong>{summary.finishedRuns.length}</strong><span>Sortides</span></div>
          <div className="summary-card"><strong>{formatDistance(summary.totalDistance)} km</strong><span>Kilòmetres</span></div>
          <div className="summary-card"><strong>{formatTime(summary.totalSeconds)}</strong><span>Temps total</span></div>
          <div className="summary-card"><strong>{formatPace(summary.totalDistance, summary.totalSeconds)} min/km</strong><span>Ritme mitjà</span></div>
          <div className="summary-card"><strong>{summary.bestPace > 0 ? `${Math.floor(summary.bestPace / 60)}:${String(Math.floor(summary.bestPace % 60)).padStart(2, '0')}` : '—'} min/km</strong><span>Millor ritme</span></div>
        </div>
      )}
    </IonContent>
  </IonPage>
  );
};

export default SummaryPage;
