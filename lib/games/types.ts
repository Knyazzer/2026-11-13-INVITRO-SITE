export type GameRound={id:string;game:'yak'|'pelsh';category:string;hint:string;mask:string;letters:string;attempts:number;solved:boolean;finished:boolean;answer?:string;choices?:{id:string,title:string}[];audio?:string;guest:boolean;played?:number;cueNumber?:number;clips?:string[]};

export function hasCompletedBothGames(progress: Record<GameRound['game'], {solved:number;total:number}>) {
  return [progress.yak, progress.pelsh].every(game => game.total > 0 && game.solved === game.total);
}

export type GameProgress = Record<'yak' | 'pelsh', {solved: number; total: number}>;

export function combinedProgress(progress: GameProgress) {
  const total = progress.yak.total + progress.pelsh.total;
  const solved = progress.yak.solved + progress.pelsh.solved;
  return {total, solved, remaining: total - solved};
}

export function remainingLabel(count: number) {
  const form = new Intl.PluralRules('ru').select(count);
  return `До второго билета — ${count} ${form === 'one' ? 'задание' : form === 'few' ? 'задания' : 'заданий'}`;
}
