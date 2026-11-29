// This order matches the numbered marks on the INVITRO FM receiver.
export const AGGLOMERATIONS = [
  'Беларусь', 'Северо-Запад', 'Центр', 'Москва и Центр компетенций', 'Юг',
  'Приволжье', 'Урал', 'Казахстан', 'Сибирь и Дальний Восток', 'VET UNION',
] as const;

export function listedAgglomeration(value: string) {
  const key = value.trim().toLowerCase();
  return AGGLOMERATIONS.find(name => name.toLowerCase() === key);
}
