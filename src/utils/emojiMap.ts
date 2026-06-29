export const EMOJI_MAP: Record<string, string> = {
  ':)': '😊',
  ':(': '☹️',
  ';)': '😉',
  ':D': '😃',
  'XD': '😆',
  '<3': '❤️',
  ':P': '😛',
  ':o': '😮',
  ':|': '😐',
  'B)': '😎',
  ':*': '😘',
  ':/': '😕',
  ':@': '😡',
  ':S': '😟',
  '(y)': '👍',
  '(n)': '👎',
  'o:)': '😇',
  '3:)': '😈',
};

export function convertTextToEmoji(text: string): string {
  let result = text;
  Object.entries(EMOJI_MAP).forEach(([key, value]) => {
    // Escape special characters for regex
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedKey, 'g');
    result = result.replace(regex, value);
  });
  return result;
}
