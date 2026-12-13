const mockJokes = [
  'Why did the scarecrow win an award? Because he was outstanding in his field!',
  'What do you call a bear with no teeth? A gummy bear!',
  'Why did the bicycle fall over? Because it was two-tired!',
  'What do you call cheese that is not yours? Nacho cheese!',
  'Why did the math book look sad? Because it had too many problems!',
]

// Keep returning a joke string when replacing the mock with an API request.
export async function getRandomJoke(previousJoke = '') {
  const differentJokes = mockJokes.filter((joke) => joke !== previousJoke)
  const availableJokes = differentJokes.length > 0 ? differentJokes : mockJokes
  const randomIndex = Math.floor(Math.random() * availableJokes.length)

  return availableJokes[randomIndex]
}
