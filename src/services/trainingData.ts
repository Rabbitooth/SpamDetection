import spamCSV from '../data/spam.csv?raw';

interface TrainingEmail {
  label: 'spam' | 'ham';
  text: string;
}

export function loadTrainingData(): TrainingEmail[] {
  const lines = spamCSV.split('\n').slice(1);
  const emails: TrainingEmail[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;

    const match = line.match(/^(spam|ham),"?([^"]*)"?/);
    if (match) {
      emails.push({
        label: match[1] as 'spam' | 'ham',
        text: match[2]
      });
    }
  }

  return emails;
}

export function extractFeatures(text: string) {
  const lower = text.toLowerCase();

  const wordCount = text.split(/\s+/).length;
  const charCount = text.length;
  const avgWordLength = charCount / Math.max(wordCount, 1);

  const exclamationCount = (text.match(/!/g) || []).length;
  const questionCount = (text.match(/\?/g) || []).length;
  const dollarCount = (text.match(/\$/g) || []).length;

  const capsCount = (text.match(/[A-Z]/g) || []).length;
  const letterCount = (text.match(/[a-zA-Z]/g) || []).length;
  const capsRatio = letterCount > 0 ? capsCount / letterCount : 0;

  const digitCount = (text.match(/\d/g) || []).length;

  const urlCount = (text.match(/https?:\/\/|www\./gi) || []).length;

  const spamWords = [
    'free', 'win', 'winner', 'cash', 'prize', 'claim', 'urgent', 'call now',
    'txt', 'text', 'reply', 'mobile', 'tone', 'subscribe', 'guaranteed',
    'congratulations', 'selected', 'award', 'click', 'here', 'now',
    'limited', 'offer', 'act now', 'bonus', 'discount', 'cheap', 'loan'
  ];

  const spamWordCount = spamWords.reduce((count, word) => {
    return count + (lower.includes(word) ? 1 : 0);
  }, 0);

  return {
    wordCount,
    charCount,
    avgWordLength,
    exclamationCount,
    questionCount,
    dollarCount,
    capsRatio,
    digitCount,
    urlCount,
    spamWordCount
  };
}

export function trainNaiveBayes() {
  const emails = loadTrainingData();

  const spamEmails = emails.filter(e => e.label === 'spam');
  const hamEmails = emails.filter(e => e.label === 'ham');

  const spamProb = spamEmails.length / emails.length;
  const hamProb = hamEmails.length / emails.length;

  const spamWords = new Map<string, number>();
  const hamWords = new Map<string, number>();

  let totalSpamWords = 0;
  let totalHamWords = 0;

  for (const email of spamEmails) {
    const words = email.text.toLowerCase().split(/\W+/);
    for (const word of words) {
      if (word.length > 2) {
        spamWords.set(word, (spamWords.get(word) || 0) + 1);
        totalSpamWords++;
      }
    }
  }

  for (const email of hamEmails) {
    const words = email.text.toLowerCase().split(/\W+/);
    for (const word of words) {
      if (word.length > 2) {
        hamWords.set(word, (hamWords.get(word) || 0) + 1);
        totalHamWords++;
      }
    }
  }

  return {
    spamProb,
    hamProb,
    spamWords,
    hamWords,
    totalSpamWords,
    totalHamWords,
    vocabulary: new Set([...spamWords.keys(), ...hamWords.keys()])
  };
}
