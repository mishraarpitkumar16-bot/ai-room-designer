import os
import shutil
import time

def run_dummy_generation(input_path: str, output_dir: str):
    os.makedirs(output_dir, exist_ok=True)
    time.sleep(5)

    output_path = os.path.join(output_dir, "result_1.jpg")
    try:
        shutil.copy(input_path, output_path)
    except FileNotFoundError:
        # If running from different CWD without correct relative paths, just create empty
        with open(output_path, "wb") as f:
            f.write(b"")
    return [output_path]
