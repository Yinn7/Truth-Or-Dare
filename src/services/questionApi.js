import sampleQuestions from '../data/sampleQuestions.js'

const API_URL = 'https://api.it-bulls.com/truth-or-dare/v1/truth-or-dare.php'

function getSampleQuestion(questionType, previousQuestion) {
  const questions = sampleQuestions[questionType]
  const differentQuestions = questions.filter((question) => question !== previousQuestion)
  const availableQuestions = differentQuestions.length > 0 ? differentQuestions : questions
  const randomIndex = Math.floor(Math.random() * availableQuestions.length)

  return availableQuestions[randomIndex]
}

export async function getQuestion(gameSettings, questionType, previousQuestion = '') {
  const { mode, stage } = gameSettings
  const apiKey = import.meta.env.VITE_RAPIDAPI_KEY

  if (!apiKey) {
    return {
      text: getSampleQuestion(questionType, previousQuestion),
      source: 'sample',
    }
  }

  const parameters = new URLSearchParams({
    game: mode,
    mode: questionType,
    stage,
    lang: 'English',
  })

  try {
    const response = await fetch(`${API_URL}?${parameters}`, {
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'api.it-bulls.com',
      },
    })

    const data = await response.json()

    if (!response.ok || !data.ok || !data.text) {
      throw new Error(data.error || 'Could not load a question.')
    }

    return {
      text: data.text,
      source: 'api',
    }
  } catch (error) {
    console.error('Could not load a question from the API:', error)

    return {
      text: getSampleQuestion(questionType, previousQuestion),
      source: 'sample',
    }
  }
}
