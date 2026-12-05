import sampleQuestions from '../data/sampleQuestions.js'

const API_URL = '/api/truth-or-dare'

function getSampleQuestion(questionType, previousQuestion) {
  const questions = sampleQuestions[questionType]
  const differentQuestions = questions.filter((question) => question !== previousQuestion)
  const availableQuestions = differentQuestions.length > 0 ? differentQuestions : questions
  const randomIndex = Math.floor(Math.random() * availableQuestions.length)

  return availableQuestions[randomIndex]
}

export async function getQuestion(gameSettings, questionType, previousQuestion = '') {
  const { mode, stage } = gameSettings
  const parameters = new URLSearchParams({
    game: mode,
    mode: questionType,
    stage,
    lang: 'English',
  })

  try {
    const response = await fetch(`${API_URL}?${parameters}`)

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
