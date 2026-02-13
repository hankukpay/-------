export function SuggestionWord(lang: string): string {
  switch (lang) {
    case 'ko':
      return '슈링크';
    case 'en':
      return 'shurink';
    case 'ja':
      return 'シュリンク';
    case 'zh':
      return '收缩';
    default:
      return 'shurink';
  }
}
