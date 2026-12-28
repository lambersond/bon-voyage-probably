/** Words in a row, the way they stand in a sentence. */
export const listed = (words: string[]) =>
  words.length < 3
    ? words.join(' and ')
    : `${words.slice(0, -1).join(', ')}, and ${words.at(-1)}`
