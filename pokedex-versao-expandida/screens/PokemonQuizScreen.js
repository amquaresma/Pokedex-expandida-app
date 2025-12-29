import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getPokemonList, getPokemon } from '../utils/api/graphqlClient';
import { saveToLocalStorage, loadFromLocalStorage, STORAGE_KEYS } from '../utils/utils';

const questionTypes = [
  'silhouette', // Silhueta do Pokémon
  'typeguess',  // Advinhar o tipo do Pokémon
  'evolution',  // Evolução do Pokémon
  'moves',      // Movimentos do Pokémon
  'regions'     // Região do Pokémon
];

const PokemonQuizScreen = ({ navigation }) => {
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizResults, setQuizResults] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [quizDuration, setQuizDuration] = useState(0);
  
  const { data: pokemonList, isLoading } = useQuery({
    queryKey: ['/api/pokemon-quiz'],
    queryFn: () => getPokemonList(0, 150),
    enabled: !quizStarted || questions.length === 0,
  });
  
  useEffect(() => {
    const loadQuizResults = async () => {
      const results = await loadFromLocalStorage(STORAGE_KEYS.QUIZ_RESULTS, []);
      setQuizResults(results);
    };
    
    loadQuizResults();
  }, []);
  
  const startQuiz = async () => {
    if (!pokemonList || pokemonList.length === 0) {
      Alert.alert('Erro', 'Não foi possível carregar os dados para o quiz.');
      return;
    }
    
    try {
      const generatedQuestions = await generateQuestions(pokemonList, 10);
      setQuestions(generatedQuestions);
      setAnswers(new Array(10).fill(null));
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setShowAnswer(false);
      setQuizCompleted(false);
      setScore(0);
      setQuizStarted(true);
      setStartTime(Date.now());
    } catch (error) {
      console.error('Erro ao iniciar quiz:', error);
      Alert.alert('Erro', 'Não foi possível iniciar o quiz. Tente novamente.');
    }
  };
  
  const generateQuestions = async (pokemonData, count) => {
    const generatedQuestions = [];
    
    if (!pokemonData || pokemonData.length < 4) {
      throw new Error('Dados insuficientes para criar o quiz');
    }
    
    for (let i = 0; i < count; i++) {
      const questionType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
      
      let question;
      switch (questionType) {
        case 'silhouette':
          question = createSilhouetteQuestion(pokemonData);
          break;
        case 'typeguess':
          question = createTypeGuessQuestion(pokemonData);
          break;
        case 'evolution':
          question = createEvolutionQuestion(pokemonData);
          break;
        case 'moves':
          question = createMovesQuestion(pokemonData);
          break;
        case 'regions':
          question = createRegionsQuestion(pokemonData);
          break;
        default:
          question = createSilhouetteQuestion(pokemonData);
      }
      
      generatedQuestions.push(question);
    }
    
    return generatedQuestions;
  };
  
  const createSilhouetteQuestion = (pokemonData) => {
    const correctPokemon = pokemonData[Math.floor(Math.random() * pokemonData.length)];
    
    const incorrectOptions = getRandomPokemon(pokemonData, 3, [correctPokemon.id]);
    
    const options = [
      correctPokemon.name,
      ...incorrectOptions.map(p => p.name)
    ].sort(() => Math.random() - 0.5);
    
    return {
      type: 'silhouette',
      questionText: 'Quem é esse Pokémon?',
      image: correctPokemon.artwork,
      imageTreatment: 'silhouette',
      options,
      correctAnswer: options.indexOf(correctPokemon.name),
      correctPokemon
    };
  };
  
  const createTypeGuessQuestion = (pokemonData) => {
    const correctPokemon = pokemonData[Math.floor(Math.random() * pokemonData.length)];
    
    const possibleTypes = [
      'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
      'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
    ];
    
    const correctTypes = correctPokemon.types;
    const incorrectTypes = possibleTypes
      .filter(type => !correctTypes.includes(type))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    const options = [
      correctTypes[0],
      ...incorrectTypes
    ].sort(() => Math.random() - 0.5);
    
    return {
      type: 'typeguess',
      questionText: `Qual é o tipo principal do ${correctPokemon.name}?`,
      image: correctPokemon.artwork,
      options,
      correctAnswer: options.indexOf(correctTypes[0]),
      correctPokemon
    };
  };
  
  const createEvolutionQuestion = (pokemonData) => {
    // Pokémon com evoluções conhecidas (simplificado)
    const evolutionPairs = [
      { base: 1, evolved: 2 }, // Bulbasaur -> Ivysaur
      { base: 4, evolved: 5 }, // Charmander -> Charmeleon
      { base: 7, evolved: 8 }, // Squirtle -> Wartortle
      { base: 25, evolved: 26 }, // Pikachu -> Raichu
      { base: 133, evolved: 134 } // Eevee -> Vaporeon
    ];
    
    const randomPair = evolutionPairs[Math.floor(Math.random() * evolutionPairs.length)];
    
    const basePokemon = pokemonData.find(p => p.id === randomPair.base) || pokemonData[0];
    const evolvedPokemon = pokemonData.find(p => p.id === randomPair.evolved) || pokemonData[1];
    
    const incorrectOptions = getRandomPokemon(pokemonData, 3, [evolvedPokemon.id])
      .map(p => p.name);
    
    const options = [
      evolvedPokemon.name,
      ...incorrectOptions
    ].sort(() => Math.random() - 0.5);
    
    return {
      type: 'evolution',
      questionText: `Em qual Pokémon o ${basePokemon.name} evolui?`,
      image: basePokemon.artwork,
      options,
      correctAnswer: options.indexOf(evolvedPokemon.name),
      correctPokemon: evolvedPokemon
    };
  };
  
  const createMovesQuestion = (pokemonData) => {
    const movesByType = {
      fire: ['Flamethrower', 'Fire Blast', 'Ember', 'Heat Wave'],
      water: ['Hydro Pump', 'Surf', 'Water Gun', 'Bubble Beam'],
      grass: ['Solar Beam', 'Razor Leaf', 'Vine Whip', 'Seed Bomb'],
      electric: ['Thunderbolt', 'Thunder', 'Spark', 'Discharge'],
      psychic: ['Psychic', 'Psybeam', 'Confusion', 'Psyshock']
    };
    
    const correctPokemon = pokemonData[Math.floor(Math.random() * pokemonData.length)];
    const correctType = correctPokemon.types[0];
    
    let correctMoves = movesByType[correctType] || movesByType.normal;
    if (!correctMoves) {
      // Fallback se o tipo não estiver mapeado
      correctMoves = ['Tackle', 'Quick Attack', 'Body Slam', 'Double Edge'];
    }
    
    const correctMove = correctMoves[Math.floor(Math.random() * correctMoves.length)];
    
    // Gerar opções incorretas de outros tipos
    let incorrectMoves = [];
    Object.keys(movesByType).forEach(type => {
      if (type !== correctType) {
        incorrectMoves = [...incorrectMoves, ...movesByType[type]];
      }
    });
    
    incorrectMoves = incorrectMoves
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    const options = [correctMove, ...incorrectMoves].sort(() => Math.random() - 0.5);
    
    return {
      type: 'moves',
      questionText: `Qual desses movimentos é mais provável que ${correctPokemon.name} aprenda?`,
      image: correctPokemon.artwork,
      options,
      correctAnswer: options.indexOf(correctMove),
      correctPokemon
    };
  };
  
  const createRegionsQuestion = (pokemonData) => {
    const regions = [
      'Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar'
    ];
    
    // Mapeamento simplificado de ID para região
    const getRegionByPokemonId = (id) => {
      if (id <= 151) return 'Kanto';
      if (id <= 251) return 'Johto';
      if (id <= 386) return 'Hoenn';
      if (id <= 493) return 'Sinnoh';
      if (id <= 649) return 'Unova';
      if (id <= 721) return 'Kalos';
      if (id <= 809) return 'Alola';
      return 'Galar';
    };
    
    const correctPokemon = pokemonData[Math.floor(Math.random() * pokemonData.length)];
    const correctRegion = getRegionByPokemonId(correctPokemon.id);
    
    const incorrectRegions = regions
      .filter(r => r !== correctRegion)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    const options = [correctRegion, ...incorrectRegions].sort(() => Math.random() - 0.5);
    
    return {
      type: 'regions',
      questionText: `De qual região ${correctPokemon.name} se originou?`,
      image: correctPokemon.artwork,
      options,
      correctAnswer: options.indexOf(correctRegion),
      correctPokemon
    };
  };
  
  const getRandomPokemon = (pokemonData, count, excludeIds = []) => {
    const filteredPokemon = pokemonData.filter(p => !excludeIds.includes(p.id));
    const shuffled = [...filteredPokemon].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  };
  
  const handleSelectAnswer = (answerIndex) => {
    setSelectedAnswer(answerIndex);
    
    // Atualizar respostas
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setAnswers(newAnswers);
    
    // Mostrar resposta correta
    setShowAnswer(true);
    
    // Esperar um momento antes de ir para a próxima pergunta
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        goToNextQuestion();
      } else {
        finishQuiz();
      }
    }, 1500);
  };
  
  const goToNextQuestion = () => {
    setCurrentQuestionIndex(currentQuestionIndex + 1);
    setSelectedAnswer(null);
    setShowAnswer(false);
  };
  
  const finishQuiz = async () => {
    const endTime = Date.now();
    const duration = Math.floor((endTime - startTime) / 1000);
    setQuizDuration(duration);
    
    // Calcular pontuação
    let finalScore = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        finalScore++;
      }
    });
    
    setScore(finalScore);
    setQuizCompleted(true);
    
    // Salvar resultado
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      score: finalScore,
      total: questions.length,
      duration: duration,
      percentage: Math.round((finalScore / questions.length) * 100)
    };
    
    const updatedResults = [...quizResults, newResult].sort((a, b) => b.date.localeCompare(a.date));
    setQuizResults(updatedResults);
    await saveToLocalStorage(STORAGE_KEYS.QUIZ_RESULTS, updatedResults);
  };
  
  const resetQuiz = () => {
    setQuizStarted(false);
    setQuizCompleted(false);
    setQuestions([]);
    setAnswers([]);
    setSelectedAnswer(null);
    setCurrentQuestionIndex(0);
    setShowAnswer(false);
  };
  
  // Renderização do quiz
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#EF4444" />
        <Text style={styles.loadingText}>Carregando Pokémon...</Text>
      </View>
    );
  }
  
  if (!quizStarted) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Pokémon Quiz</Text>
          <Text style={styles.subtitle}>Teste seu conhecimento sobre Pokémon!</Text>
        </View>
        
        <TouchableOpacity style={styles.startButton} onPress={startQuiz}>
          <Text style={styles.startButtonText}>Iniciar Novo Quiz</Text>
        </TouchableOpacity>
        
        {quizResults.length > 0 && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>Seus Últimos Resultados</Text>
            <ScrollView style={styles.resultsList}>
              {quizResults.slice(0, 5).map((result, index) => (
                <View key={result.id} style={styles.resultItem}>
                  <Text style={styles.resultDate}>
                    {new Date(result.date).toLocaleDateString()} ({result.duration}s)
                  </Text>
                  <Text style={styles.resultScore}>
                    {result.score}/{result.total} ({result.percentage}%)
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    );
  }
  
  if (quizCompleted) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.resultScreen}>
          <Text style={styles.resultTitle}>Quiz Completado!</Text>
          
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Sua pontuação:</Text>
            <Text style={styles.score}>{score}/{questions.length}</Text>
            <Text style={styles.scorePercentage}>
              {Math.round((score / questions.length) * 100)}%
            </Text>
          </View>
          
          <Text style={styles.durationText}>
            Tempo: {Math.floor(quizDuration / 60)}min {quizDuration % 60}s
          </Text>
          
          <View style={styles.resultButtons}>
            <TouchableOpacity 
              style={[styles.button, styles.reviewButton]} 
              onPress={() => {
                setCurrentQuestionIndex(0);
                setShowAnswer(true);
              }}
            >
              <Text style={styles.buttonText}>Revisar Respostas</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.newQuizButton]} 
              onPress={resetQuiz}
            >
              <Text style={styles.buttonText}>Novo Quiz</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }
  
  const currentQuestion = questions[currentQuestionIndex];
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.questionContainer}>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Pergunta {currentQuestionIndex + 1} de {questions.length}
          </Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                {width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`}
              ]} 
            />
          </View>
        </View>
        
        <Text style={styles.questionText}>{currentQuestion.questionText}</Text>
        
        <View style={styles.imageContainer}>
          <Image 
            source={{uri: currentQuestion.image}} 
            style={[
              styles.questionImage,
              currentQuestion.imageTreatment === 'silhouette' && styles.silhouetteImage
            ]} 
          />
        </View>
        
        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option, index) => (
            <TouchableOpacity 
              key={index}
              style={[
                styles.optionButton,
                selectedAnswer === index && styles.selectedOption,
                showAnswer && index === currentQuestion.correctAnswer && styles.correctOption,
                showAnswer && selectedAnswer === index && 
                  selectedAnswer !== currentQuestion.correctAnswer && styles.incorrectOption
              ]}
              onPress={() => !showAnswer && handleSelectAnswer(index)}
              disabled={showAnswer}
            >
              <Text 
                style={[
                  styles.optionText,
                  (showAnswer && index === currentQuestion.correctAnswer) && styles.correctOptionText,
                  (showAnswer && selectedAnswer === index && 
                   selectedAnswer !== currentQuestion.correctAnswer) && styles.incorrectOptionText
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#EF4444',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultsContainer: {
    margin: 20,
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultsList: {
    maxHeight: 200,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  resultDate: {
    color: '#666',
  },
  resultScore: {
    fontWeight: 'bold',
  },
  questionContainer: {
    padding: 20,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#ddd',
    borderRadius: 4,
  },
  progressFill: {
    height: 8,
    backgroundColor: '#EF4444',
    borderRadius: 4,
  },
  questionText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  questionImage: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
  },
  silhouetteImage: {
    tintColor: '#000',
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  optionText: {
    fontSize: 16,
  },
  selectedOption: {
    backgroundColor: '#f0f0f0',
    borderColor: '#999',
  },
  correctOption: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
  },
  incorrectOption: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  correctOptionText: {
    color: '#155724',
    fontWeight: 'bold',
  },
  incorrectOptionText: {
    color: '#721c24',
    fontWeight: 'bold',
  },
  resultScreen: {
    padding: 20,
    alignItems: 'center',
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 16,
    marginBottom: 10,
  },
  score: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  scorePercentage: {
    fontSize: 24,
    color: '#666',
  },
  durationText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  resultButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    padding: 15,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  reviewButton: {
    backgroundColor: '#4B5563',
  },
  newQuizButton: {
    backgroundColor: '#EF4444',
  },
});

export default PokemonQuizScreen;