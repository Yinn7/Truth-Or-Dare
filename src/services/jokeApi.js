const mockJokes = [
  'Why did the scarecrow win an award? Because he was outstanding in his field!',
  'What do you call a bear with no teeth? A gummy bear!',
  'Why did the bicycle fall over? Because it was two-tired!',
  'What do you call cheese that is not yours? Nacho cheese!',
  'Why did the math book look sad? Because it had too many problems!',
]

const JOKES_API_URL = '/api/jokes/random?source=dad&count=1&safe=true'

function getMockJoke(previousJoke) {
  const differentJokes = mockJokes.filter((joke) => joke !== previousJoke)
  const availableJokes = differentJokes.length > 0 ? differentJokes : mockJokes
  const randomIndex = Math.floor(Math.random() * availableJokes.length)

  return availableJokes[randomIndex]
}

export async function getRandomJoke(previousJoke = '') {
  try {
    const response = await fetch(JOKES_API_URL)
    const data = await response.json()
    const joke = data?.jokes?.[0]?.joke

    if (!response.ok || typeof joke !== 'string' || !joke.trim()) {
      throw new Error(data?.error || 'The joke API returned no joke.')
    }

    return joke.trim()
  } catch (error) {
    console.warn('Could not load a joke from the API; using a local fallback.', error)
    return getMockJoke(previousJoke)
  }
}
