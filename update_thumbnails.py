import os
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

def capture_screenshot(html_path, output_path):
    print(f"正在处理: {html_path}")
    try:
        chrome_options = Options()
        chrome_options.add_argument("--headless")
        chrome_options.add_argument("--window-size=1280,720")
        
        driver = webdriver.Chrome(options=chrome_options)
        driver.get(f"file://{html_path}")
        time.sleep(2)
        driver.save_screenshot(output_path)
        driver.quit()
        print(f"成功生成缩略图: {output_path}")
    except Exception as e:
        print(f"生成缩略图时出错: {str(e)}")

def update_thumbnails():
    base_path = os.path.dirname(os.path.abspath(__file__))
    print(f"基础路径: {base_path}")
    
    thumbnails_dir = os.path.join(base_path, 'thumbnails')
    if not os.path.exists(thumbnails_dir):
        os.makedirs(thumbnails_dir)
        print(f"创建缩略图目录: {thumbnails_dir}")
    
    folders = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p']
    
    for folder in folders:
        folder_path = os.path.join(base_path, folder)
        html_path = os.path.join(folder_path, 'index.html')
        
        if os.path.exists(html_path):
            print(f"找到文件: {html_path}")
            thumbnail_path = os.path.join(thumbnails_dir, f"{folder}.png")
            capture_screenshot(html_path, thumbnail_path)
        else:
            print(f"文件不存在: {html_path}")

if __name__ == "__main__":
    print("开始更新缩略图...")
    update_thumbnails()
    print("更新完成!")