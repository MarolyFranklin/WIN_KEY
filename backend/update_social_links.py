import os

workspace_dir = r"c:\Users\MAROLY\Downloads\Win_Key (1)\Win_Key"

old_html = """<div class="social-links">
                    <a href="#"><img src="../assets/img/facebook.png" alt="FB"></a>
                    <a href="#"><img src="../assets/img/ig.png" alt="IG"></a>
                    <a href="#"><img src="../assets/img/tikok.png" alt="TK"></a>
                </div>"""

new_html = """<div class="social-links">
                    <a href="https://www.facebook.com/winkey" target="_blank"><img src="../assets/img/facebook.png" alt="FB"></a>
                    <a href="https://www.instagram.com/winkey" target="_blank"><img src="../assets/img/ig.png" alt="IG"></a>
                    <a href="https://www.tiktok.com/@winkey" target="_blank"><img src="../assets/img/tikok.png" alt="TK"></a>
                </div>"""

# Alternative formatting in case of spaces
old_html_2 = """<div class="social-links">
                    <a href="#"><img src="../assets/img/facebook.png" alt="FB"></a>
                    <a href="#"><img src="../assets/img/ig.png" alt="IG"></a>
                    <a href="#"><img src="../assets/img/tikok.png" alt="TK"></a>
                </div>"""

count = 0
for root, dirs, files in os.walk(workspace_dir):
    for file in files:
        if file.endswith('.html'):
            filepath = os.path.join(root, file)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                new_content = content.replace(old_html, new_html)
                if new_content != content:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Updated {filepath}")
                    count += 1
                else:
                    # Try a more robust regex or line-by-line replace
                    import re
                    pattern = re.compile(r'<a href="#"><img src="\.\./assets/img/facebook\.png" alt="FB"></a>\s*<a href="#"><img src="\.\./assets/img/ig\.png" alt="IG"></a>\s*<a href="#"><img src="\.\./assets/img/tikok\.png" alt="TK"></a>')
                    replacement = r'<a href="https://www.facebook.com/winkey" target="_blank"><img src="../assets/img/facebook.png" alt="FB"></a>\n                    <a href="https://www.instagram.com/winkey" target="_blank"><img src="../assets/img/ig.png" alt="IG"></a>\n                    <a href="https://www.tiktok.com/@winkey" target="_blank"><img src="../assets/img/tikok.png" alt="TK"></a>'
                    
                    new_content2 = pattern.sub(replacement, content)
                    if new_content2 != content:
                        with open(filepath, 'w', encoding='utf-8') as f:
                            f.write(new_content2)
                        print(f"Updated (regex) {filepath}")
                        count += 1

            except Exception as e:
                print(f"Error on {filepath}: {e}")

print(f"Total files updated: {count}")
