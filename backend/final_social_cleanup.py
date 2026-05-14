import os
import re

workspace_dir = r"c:\Users\MAROLY\Downloads\Win_Key (1)\Win_Key"

# Patterns to match any current version (with or without slash, with or without /winkey)
patterns = {
    'fb': re.compile(r'https://www\.facebook\.com(/winkey|/)?'),
    'ig': re.compile(r'https://www\.instagram\.com(/winkey|/)?'),
    'tk': re.compile(r'https://www\.tiktok\.com(/@winkey|/)?')
}

replacements = {
    'fb': 'https://www.facebook.com',
    'ig': 'https://www.instagram.com',
    'tk': 'https://www.tiktok.com'
}

count = 0
for root, dirs, files in os.walk(workspace_dir):
    for file in files:
        if file.endswith('.html'):
            filepath = os.path.join(root, file)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                new_content = content
                new_content = patterns['fb'].sub(replacements['fb'], new_content)
                new_content = patterns['ig'].sub(replacements['ig'], new_content)
                new_content = patterns['tk'].sub(replacements['tk'], new_content)
                
                if new_content != content:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Cleaned links in {filepath}")
                    count += 1
            except Exception as e:
                print(f"Error on {filepath}: {e}")

print(f"Total files cleaned: {count}")
