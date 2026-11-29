import {combinedProgress, remainingLabel, type GameProgress} from '@/lib/games/types';

export default function TaskCounter({progress, earned = false, guest = false}: {progress: GameProgress; earned?: boolean; guest?: boolean}) {
  const {solved, total, remaining} = combinedProgress(progress);
  if (guest) return <div className="game-task-counter"><span><b>{total} задания</b> — второй билет</span><small>Войдите в «Мой билет», чтобы сохранять прогресс. Без регистрации доступен один тренировочный раунд каждой игры.</small></div>;
  const status = earned ? 'Второй билет получен' :
    remaining ? remainingLabel(remaining) : 'Все задания пройдены';
  return <div className="game-task-counter" role="status" aria-live="polite">
    <span>Всего пройдено <b>{solved} из {total}</b></span>
    <progress aria-label="Пройденные задания обеих игр" value={solved} max={total}/>
    <small>{status}</small>
  </div>;
}
