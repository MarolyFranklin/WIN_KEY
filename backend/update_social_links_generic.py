import os

workspace_dir = r"c:\Users\MAROLY\Downloads\Win_Key (1)\Win_Key"

# Old URLs (the ones I just put)
old_fb = "https://www.facebook.com/winkey"
old_ig = "https://www.instagram.com/winkey"
old_tk = "https://www.tiktok.com/@winkey"

# New URLs (just the homepages)
new_fb = "https://www.facebook.com"
new_ig = "https://www.instagram.com"
new_tk = "https://www.tiktok.com"

count = 0
for root, dirs, files in os.walk(workspace_dir):
    for file in files:
        if file.endswith('.html'):
            filepath = os.path.join(root, file)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                updated_content = content
                updated_content = updated_content.replace(old_fb, new_fb)
                updated_content = updated_content.replace(old_ig, new_ig)
                updated_content = updated_content.replace(old_tk, new_tk)
                
                if updated_content != content:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(updated_content)
                    print(f"Updated {filepath}")
                    count += 1
            except Exception as e:
                print(f"Error on {filepath}: {e}")

print(f"Total files updated: {count}")
