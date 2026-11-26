"""
Fine-tune a pre-trained transformer for mood/emotion classification.
Labels: ['anxious', 'depressed', 'neutral', 'calm', 'happy']
"""
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer,
)
from datasets import Dataset
import torch
import numpy as np
from sklearn.metrics import accuracy_score, f1_score

LABELS = ["anxious", "depressed", "neutral", "calm", "happy"]
LABEL2ID = {l: i for i, l in enumerate(LABELS)}
ID2LABEL = {i: l for i, l in enumerate(LABELS)}


def build_model(model_name: str = "distilbert-base-uncased"):
    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSequenceClassification.from_pretrained(
        model_name,
        num_labels=len(LABELS),
        id2label=ID2LABEL,
        label2id=LABEL2ID,
    )
    return tokenizer, model


def tokenize_dataset(dataset: Dataset, tokenizer, max_length: int = 128):
    return dataset.map(
        lambda x: tokenizer(x["text"], truncation=True, padding="max_length", max_length=max_length),
        batched=True,
    )


def compute_metrics(eval_pred):
    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, preds),
        "f1_macro": f1_score(labels, preds, average="macro"),
    }


def train(train_dataset, eval_dataset, output_dir: str = "models/saved/mood_classifier"):
    tokenizer, model = build_model()

    train_ds = tokenize_dataset(Dataset.from_list(train_dataset), tokenizer)
    eval_ds = tokenize_dataset(Dataset.from_list(eval_dataset), tokenizer)

    args = TrainingArguments(
        output_dir=output_dir,
        num_train_epochs=5,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=32,
        evaluation_strategy="epoch",
        save_strategy="best",
        load_best_model_at_end=True,
        metric_for_best_model="f1_macro",
        logging_dir=f"{output_dir}/logs",
        fp16=torch.cuda.is_available(),
    )

    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=train_ds,
        eval_dataset=eval_ds,
        compute_metrics=compute_metrics,
    )
    trainer.train()
    trainer.save_model(output_dir)
    tokenizer.save_pretrained(output_dir)
    print(f"Model saved to {output_dir}")
