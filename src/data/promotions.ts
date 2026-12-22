export type Promotion = {
  id: string
  title: string
  detail: string
  emoji: string
  filter: string
  isFavourite: boolean
  isActive: boolean
}

export const initialPromotions: Promotion[] = [
  { id: '1', emoji: '🎂', title: 'Birthday Special', detail: 'Your choice - customize offer', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
  { id: '2', emoji: '💕', title: 'Anniversary Discount', detail: 'Your choice - customize discount %', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
  { id: '6', emoji: '🍹', title: 'Happy Hour (For All)', detail: '2-for-1 drinks during happy hour', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: true },
  { id: '8', emoji: '🧠', title: 'Quiz Night', detail: 'Weekly quiz', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
  { id: 'valentines', emoji: '❤️', title: "Valentine's Day", detail: 'Feb 14, 2026', filter: 'Evergreen', isFavourite: false, isActive: true },
  { id: 'mothers', emoji: '🌸', title: "Mother's Day", detail: 'May 10, 2026', filter: 'Evergreen', isFavourite: false, isActive: false },
]
export const getPromotionById = (id: string) => {
  return initialPromotions.find(p => p.id === id) || initialPromotions[0];
};
