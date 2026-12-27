/* "71%", "top 7%", "8,142", or the raw text when a figure is not a number. */
export const figure = ({ raw, value, prefix = "", suffix = "" }) =>
  raw ?? prefix + value.toLocaleString("en-AU") + suffix;
