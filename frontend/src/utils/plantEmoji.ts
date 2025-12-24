export function getPlantEmoji(plantName: string, plantType?: string): string {
  const lower = plantName.toLowerCase();

  // Овощи
  if (lower.includes("картофел")) return "🥔";
  if (lower.includes("огурец") || lower.includes("огурч")) return "🥒";
  if (lower.includes("помидор") || lower.includes("томат")) return "🍅";
  if (lower.includes("морков")) return "🥕";
  if (lower.includes("перец")) return "🌶️";
  if (lower.includes("капуст")) return "🥬";
  if (lower.includes("лук")) return "🧅";
  if (lower.includes("чеснок")) return "🧄";
  if (lower.includes("баклажан")) return "🍆";
  if (lower.includes("кукуруз")) return "🌽";
  if (lower.includes("тыкв")) return "🎃";
  if (lower.includes("редис") || lower.includes("редьк")) return "🥕";
  if (lower.includes("свекл")) return "🥕";

  // Фрукты и ягоды
  if (lower.includes("яблон") || lower.includes("яблок")) return "🍎";
  if (lower.includes("груш")) return "🍐";
  if (lower.includes("вишн") || lower.includes("череш")) return "🍒";
  if (lower.includes("клубник") || lower.includes("земляник")) return "🍓";
  if (lower.includes("арбуз")) return "🍉";
  if (lower.includes("виноград")) return "🍇";
  if (lower.includes("лимон")) return "🍋";
  if (lower.includes("апельсин")) return "🍊";

  // Цветы
  if (lower.includes("роз")) return "🌹";
  if (lower.includes("тюльпан")) return "🌷";
  if (lower.includes("подсолнух")) return "🌻";
  if (lower.includes("ромашк")) return "🌼";
  if (lower.includes("лилия")) return "🌺";
  if (lower.includes("орхиде")) return "🌸";

  // Травы
  if (lower.includes("базилик") || lower.includes("укроп") || lower.includes("петрушк")) return "🌿";

  // Фолбек по типу (если передан)
  if (plantType) {
    const lowerType = plantType.toLowerCase();
    if (lowerType.includes("овощ")) return "🥬";
    if (lowerType.includes("фрукт") || lowerType.includes("ягод")) return "🍏";
    if (lowerType.includes("цвет")) return "🌻";
    if (lowerType.includes("трав")) return "🌿";
  }

  // Дефолт
  return "🌱";
}
