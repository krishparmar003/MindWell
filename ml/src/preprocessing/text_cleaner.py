import re
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords

nltk.download("punkt", quiet=True)
nltk.download("stopwords", quiet=True)


def clean_text(text: str, remove_stopwords: bool = False) -> str:
    """Basic text cleaning for mental health journal/chat entries."""
    text = text.lower().strip()
    text = re.sub(r"http\S+|www\S+", "", text)       # remove URLs
    text = re.sub(r"[^\w\s'.,!?]", "", text)          # remove special chars
    text = re.sub(r"\s+", " ", text)                  # collapse whitespace

    if remove_stopwords:
        stop = set(stopwords.words("english"))
        tokens = word_tokenize(text)
        text = " ".join(t for t in tokens if t not in stop)

    return text


def preprocess_batch(texts: list[str], remove_stopwords: bool = False) -> list[str]:
    return [clean_text(t, remove_stopwords) for t in texts]
