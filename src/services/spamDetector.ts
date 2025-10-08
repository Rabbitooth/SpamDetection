import { trainNaiveBayes } from './trainingData';

interface SpamAnalysisResult {
  isSpam: boolean;
  confidence: number;
  features: {
    suspiciousWords: string[];
    urgencyLevel: number;
    linkCount: number;
    capsPercentage: number;
  };
}

const SPAM_KEYWORDS = [
  'free', 'winner', 'cash', 'prize', 'urgent', 'act now', 'limited time',
  'click here', 'buy now', 'order now', 'guarantee', 'no risk', 'double your',
  'earn money', 'extra income', 'work from home', 'viagra', 'cialis',
  'weight loss', 'lose weight', 'credit card', 'congratulations', 'selected',
  'claim', 'bonus', 'offer expires', 'not spam', 'unsubscribe', 'click below',
  'dear friend', 'million dollars', 'nigerian prince', 'inheritance',
  'investment opportunity', 'risk-free', 'satisfaction guaranteed', 'txt', 'text'
];

const URGENCY_WORDS = [
  'urgent', 'immediate', 'act now', 'hurry', 'limited', 'expires',
  'today only', 'don\'t miss', 'last chance', 'now', 'asap', 'reply'
];

let model: ReturnType<typeof trainNaiveBayes> | null = null;

function getModel() {
  if (!model) {
    model = trainNaiveBayes();
  }
  return model;
}

function calculateNaiveBayesProbability(text: string): number {
  const { spamProb, hamProb, spamWords, hamWords, totalSpamWords, totalHamWords, vocabulary } = getModel();

  const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);

  const vocabSize = vocabulary.size;
  const laplaceSmoothingFactor = 1;

  let logSpamProb = Math.log(spamProb);
  let logHamProb = Math.log(hamProb);

  for (const word of words) {
    const spamWordCount = spamWords.get(word) || 0;
    const hamWordCount = hamWords.get(word) || 0;

    const spamWordProb = (spamWordCount + laplaceSmoothingFactor) / (totalSpamWords + vocabSize * laplaceSmoothingFactor);
    const hamWordProb = (hamWordCount + laplaceSmoothingFactor) / (totalHamWords + vocabSize * laplaceSmoothingFactor);

    logSpamProb += Math.log(spamWordProb);
    logHamProb += Math.log(hamWordProb);
  }

  const spamProbability = Math.exp(logSpamProb);
  const hamProbability = Math.exp(logHamProb);

  return spamProbability / (spamProbability + hamProbability);
}

export function analyzeEmail(subject: string, body: string): SpamAnalysisResult {
  const fullText = `${subject} ${body}`;
  const lower = fullText.toLowerCase();

  const bayesScore = calculateNaiveBayesProbability(fullText);

  const suspiciousWords = SPAM_KEYWORDS.filter(keyword =>
    lower.includes(keyword.toLowerCase())
  );

  const urgencyWords = URGENCY_WORDS.filter(word =>
    lower.includes(word.toLowerCase())
  );

  const linkMatches = fullText.match(/https?:\/\/|www\./gi) || [];
  const linkCount = linkMatches.length;

  const capsCount = fullText.replace(/[^A-Z]/g, '').length;
  const totalLetters = fullText.replace(/[^A-Za-z]/g, '').length;
  const capsPercentage = totalLetters > 0 ? (capsCount / totalLetters) * 100 : 0;

  let heuristicScore = 0;

  heuristicScore += suspiciousWords.length * 10;
  heuristicScore += urgencyWords.length * 8;
  heuristicScore += Math.min(linkCount * 12, 35);

  if (capsPercentage > 50) {
    heuristicScore += 25;
  } else if (capsPercentage > 30) {
    heuristicScore += 12;
  }

  if (fullText.length < 50 && linkCount > 0) {
    heuristicScore += 20;
  }

  if (/\$\d+|�\d+|£\d+/.test(fullText) || /\d+%\s*(off|discount)/.test(lower)) {
    heuristicScore += 12;
  }

  if (/(!!!+)|(\?\?\?+)/.test(fullText)) {
    heuristicScore += 8;
  }

  if (/\b(call|text|txt|reply)\b.*\b\d{5,}\b/i.test(fullText)) {
    heuristicScore += 20;
  }

  const heuristicConfidence = Math.min(heuristicScore / 100, 0.99);

  const finalConfidence = bayesScore * 0.7 + heuristicConfidence * 0.3;
  const isSpam = finalConfidence > 0.5;

  return {
    isSpam,
    confidence: parseFloat(finalConfidence.toFixed(4)),
    features: {
      suspiciousWords,
      urgencyLevel: urgencyWords.length,
      linkCount,
      capsPercentage: parseFloat(capsPercentage.toFixed(2))
    }
  };
}
