#!/usr/bin/env python3
import os
import json
import shutil
from pathlib import Path

def update_projects():
    """从projects.json更新项目信息到主页"""
    # 读取projects.json
    with open('projects.json', 'r', encoding='utf-8') as f:
        projects = json.load(f)
    
    # 确保thumbnails目录存在
    os.makedirs('thumbnails', exist_ok=True)
    
    # 检查缩略图是否存在，如果不存在则提示
    missing_thumbnails = []
    for project in projects:
        thumbnail_path = os.path.join('thumbnails', f'{project["id"]}.png')
        if not os.path.exists(thumbnail_path):
            missing_thumbnails.append(project["id"])
    
    if missing_thumbnails:
        print(f"警告: 以下项目缺少缩略图: {', '.join(missing_thumbnails)}")
        print("请确保在thumbnails目录中添加相应的PNG图片")
    
    # 检查项目ID是否在index.html中正确引用
    for project in projects:
        if project["description"] == "Coming Soon":
            continue
        
        # 检查项目目录是否存在
        project_dir = os.path.join(os.getcwd(), project["id"])
        if not os.path.exists(project_dir):
            print(f"警告: 项目目录 '{project["id"]}' 不存在")
        
        # 检查项目index.html是否存在
        project_index = os.path.join(project_dir, "index.html")
        if not os.path.exists(project_index) and project["id"] != "k":  # k项目有特殊处理
            print(f"警告: 项目 '{project["id"]}' 的index.html文件不存在")
    
    # 为第一个项目添加'New'绑角，其他项目移除
    for i, project in enumerate(projects):
        project_dir = os.path.join(os.getcwd(), project["id"])
        index_path = os.path.join(project_dir, "index.html")
        
        if os.path.exists(index_path):
            with open(index_path, 'r+', encoding='utf-8') as f:
                content = f.read()
                
                # 移除所有项目的绑角
                content = content.replace('class="project-new"', '')
                
                # 如果是第一个项目，添加绑角
                if i == 0:
                    content = content.replace('<div class="project-card"', 
                                            '<div class="project-card project-new"')
                
                f.seek(0)
                f.write(content)
                f.truncate()
    
    # 保存项目信息，确保与主页同步
    print(f"已更新 {len(projects)} 个项目")
    print("现在可以刷新主页查看更新后的项目列表")
    print("注意: 如果添加了新项目，请确保:")
    print("1. thumbnails目录中有对应的缩略图文件")
    print("2. 项目目录中有index.html文件")
    print("3. 项目描述格式为'中文标题\n英文标题'")

if __name__ == "__main__":
    update_projects()