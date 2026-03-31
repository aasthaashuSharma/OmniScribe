import os
import json

def get_categories_file(results_dir):
    return os.path.join(results_dir, "categories.json")

def load_categories(results_dir):
    path = get_categories_file(results_dir)

    if not os.path.exists(path):
        return {}

    try:
        with open(path, "r") as f:
            return json.load(f)
    except:
        return {}

def save_categories(results_dir, categories):
    path = get_categories_file(results_dir)

    with open(path, "w") as f:
        json.dump(categories, f, indent=4)

def update_category_count(results_dir, category):

    if not category:
        category = "general"

    category = category.strip().lower()

    categories = load_categories(results_dir)

    categories[category] = categories.get(category, 0) + 1

    save_categories(results_dir, categories)