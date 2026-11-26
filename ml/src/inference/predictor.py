"""
Load a saved model and run inference for the API.
"""
from transformers import pipeline
import os

_pipeline = None


def load_pipeline(model_dir: str = "models/saved/mood_classifier"):
    global _pipeline
    if _pipeline is None:
        _pipeline = pipeline(
            "text-classification",
            model=model_dir,
            tokenizer=model_dir,
            return_all_scores=True,
        )
    return _pipeline


def predict_mood(text: str, model_dir: str = "models/saved/mood_classifier") -> dict:
    pipe = load_pipeline(model_dir)
    results = pipe(text[:512])[0]
    top = max(results, key=lambda x: x["score"])
    return {
        "label": top["label"],
        "confidence": round(top["score"], 4),
        "all_scores": {r["label"]: round(r["score"], 4) for r in results},
    }
