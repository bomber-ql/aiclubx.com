import sys
import os
from PIL import Image
import cairosvg
from PyQt6.QtWidgets import (QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout,
                             QPushButton, QLabel, QProgressBar, QFileDialog, QScrollArea, QFrame,
                             QComboBox, QButtonGroup)
from PyQt6.QtCore import Qt, QThread, pyqtSignal, QSize, QSettings
from PyQt6.QtGui import QDragEnterEvent, QDropEvent, QPixmap, QIcon

class LanguageManager:
    def __init__(self):
        self.settings = QSettings("AIClubX", "Image2JPG")
        self.current_language = self.settings.value("language", "zh_CN")
        self.translations = {
            "zh_CN": {
                "app_title": "Image2JPG",
                "drag_drop": "拖拽图片文件到这里\n或点击选择文件",
                "intro_text": "支持PNG/SVG/WEBP格式转JPG",
                "choose_output": "选择输出目录",
                "clear_images": "清除图片",
                "start_convert": "开始转换",
                "output_path": "输出路径：未选择",
                "output_path_selected": "输出路径：{}",
                "select_images": "请选择要转换的图片文件",
                "select_output": "请先选择输出目录",
                "converting": "正在转换 {} 个文件...",
                "converting_progress": "正在转换... {}%",
                "conversion_success": "成功转换 {} 个文件",
                "conversion_empty": "转换完成，但没有成功转换的文件",
                "error_processing": "完成处理时发生错误：{}",
                "conversion_error": "发生错误：{}",
                "file_error": "转换失败: {} - {}",
                "visit_website": "访问 www.aiclubx.com",
                "choose_image_dialog": "选择图片文件",
                "image_files": "图片文件 (*.png *.svg *.webp)",
                "choose_output_dialog": "选择输出目录"
            },
            "en_US": {
                "app_title": "Image2JPG",
                "drag_drop": "Drag image files here\nor click to select files",
                "intro_text": "Supports PNG/SVG/WEBP to JPG conversion",
                "choose_output": "Choose Output Directory",
                "clear_images": "Clear Images",
                "start_convert": "Start Conversion",
                "output_path": "Output Path: Not Selected",
                "output_path_selected": "Output Path: {}",
                "select_images": "Please select image files to convert",
                "select_output": "Please select an output directory first",
                "converting": "Converting {} files...",
                "converting_progress": "Converting... {}%",
                "conversion_success": "Successfully converted {} files",
                "conversion_empty": "Conversion complete, but no files were successfully converted",
                "error_processing": "Error during completion: {}",
                "conversion_error": "Error occurred: {}",
                "file_error": "Conversion failed: {} - {}",
                "visit_website": "Visit www.aiclubx.com",
                "choose_image_dialog": "Select Image Files",
                "image_files": "Image Files (*.png *.svg *.webp)",
                "choose_output_dialog": "Select Output Directory"
            }
        }
    
    def set_language(self, language_code):
        if language_code in self.translations:
            self.current_language = language_code
            self.settings.setValue("language", language_code)
            return True
        return False
    
    def get_text(self, key):
        if key in self.translations[self.current_language]:
            return self.translations[self.current_language][key]
        # Fallback to English if the key doesn't exist in the current language
        if key in self.translations["en_US"]:
            return self.translations["en_US"][key]
        return key  # Return the key as a last resort

class Image2JPGThread(QThread):
    progress = pyqtSignal(int)
    finished = pyqtSignal(list)
    error = pyqtSignal(str)

    def __init__(self, files, quality, output_dir=None, lang_manager=None):
        super().__init__()
        self.files = files
        self.quality = quality
        self.output_dir = output_dir
        self.lang_manager = lang_manager or LanguageManager()

    def run(self):
        converted_files = []
        total = len(self.files)

        for i, file_path in enumerate(self.files):
            try:
                output_path = self._convert_file(file_path)
                if output_path:
                    converted_files.append(output_path)
                self.progress.emit(int((i + 1) / total * 100))
            except Exception as e:
                file_error = self.lang_manager.get_text("file_error").format(os.path.basename(file_path), str(e))
                self.error.emit(file_error)

        self.finished.emit(converted_files)

    def _convert_file(self, file_path):
        ext = os.path.splitext(file_path)[1].lower()
        filename = os.path.basename(file_path)
        basename = os.path.splitext(filename)[0]
        
        if self.output_dir:
            os.makedirs(self.output_dir, exist_ok=True)
            output_path = os.path.join(self.output_dir, f"{basename}_converted.jpg")
        else:
            output_path = os.path.splitext(file_path)[0] + '_converted.jpg'

        if ext == '.svg':
            cairosvg.svg2png(url=file_path, write_to=output_path.replace('.jpg', '.png'))
            with Image.open(output_path.replace('.jpg', '.png')) as img:
                img = img.convert('RGB')
                img.save(output_path, 'JPEG', quality=int(self.quality * 100))
            os.remove(output_path.replace('.jpg', '.png'))
        else:
            with Image.open(file_path) as img:
                if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
                    background = Image.new('RGB', img.size, (255, 255, 255))
                    background.paste(img, mask=img.convert('RGBA').split()[-1])
                    img = background
                elif img.mode != 'RGB':
                    img = img.convert('RGB')
                img.save(output_path, 'JPEG', quality=int(self.quality * 100))

        return output_path

class DropArea(QWidget):
    filesDropped = pyqtSignal(list)

    def __init__(self, lang_manager=None):
        super().__init__()
        self.lang_manager = lang_manager or LanguageManager()
        self.setAcceptDrops(True)
        self.setStyleSheet("""
            QWidget {
                background-color: transparent;
            }
            QLabel {
                font-size: 16px;
                color: #6b7280;
                background-color: transparent;
            }
        """)
        layout = QVBoxLayout()
        layout.setContentsMargins(5, 5, 5, 5)
        self.label = QLabel(self.lang_manager.get_text("drag_drop"))
        self.label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        layout.addWidget(self.label)
        
        self.preview_layout = QVBoxLayout()
        self.preview_layout.setContentsMargins(0, 0, 0, 0)
        self.preview_layout.setSpacing(0)
        
        self.preview_scroll = QScrollArea()
        self.preview_scroll.setStyleSheet("QScrollArea { border: none; background-color: transparent; }")
        self.preview_scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAsNeeded)
        self.preview_scroll.setVerticalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAsNeeded)
        self.preview_scroll.setWidgetResizable(True)
        self.preview_widget = QWidget()
        self.preview_widget.setStyleSheet("background-color: transparent;")
        self.preview_widget.setLayout(self.preview_layout)
        self.preview_scroll.setWidget(self.preview_widget)
        self.preview_scroll.hide()
        
        # 让滚动区域占据所有可用空间
        layout.addWidget(self.preview_scroll, 1)
        self.setLayout(layout)

    def update_language(self):
        self.label.setText(self.lang_manager.get_text("drag_drop"))

    def dragEnterEvent(self, event: QDragEnterEvent):
        if event.mimeData().hasUrls():
            event.acceptProposedAction()

    def dropEvent(self, event: QDropEvent):
        files = [url.toLocalFile() for url in event.mimeData().urls()
                if url.toLocalFile().lower().endswith(('.png', '.svg', '.webp'))]
        if files:
            self.files = files
            self.show_previews(files)
            self.filesDropped.emit(files)
            
    def show_previews(self, files):
        ## 清除现有预览
        for i in reversed(range(self.preview_layout.count())):
            self.preview_layout.itemAt(i).widget().setParent(None)

        self.label.hide()
        self.preview_scroll.show()
        preview_container = QWidget()
        preview_container.setStyleSheet("background-color: transparent;")
        
        if len(files) == 1:
            # 如果只有一张图片，使用单图片预览模式
            from PyQt6.QtWidgets import QVBoxLayout
            preview_layout = QVBoxLayout(preview_container)
            preview_layout.setContentsMargins(0, 0, 0, 0)
            preview_layout.setAlignment(Qt.AlignmentFlag.AlignCenter)
            
            # 创建一个能够自动调整大小的QLabel
            from PyQt6.QtWidgets import QSizePolicy
            
            class ResizableImageLabel(QLabel):
                def __init__(self, image_path=None, parent=None):
                    super().__init__(parent)
                    self.image_path = image_path
                    self.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Expanding)
                    self.setAlignment(Qt.AlignmentFlag.AlignCenter)
                    self.setStyleSheet("background-color: transparent;")
                    if image_path:
                        self.loadImage(image_path)
                
                def loadImage(self, path):
                    self.image_path = path
                    self.updatePixmap()
                
                def updatePixmap(self):
                    if not self.image_path:
                        return
                    pixmap = QPixmap(self.image_path)
                    if pixmap.isNull():
                        return
                    
                    # 获取父容器的大小
                    parent_size = self.parentWidget().size() if self.parentWidget() else self.size()
                    max_w = min(parent_size.width() - 20, 600)
                    max_h = min(parent_size.height() - 20, 450)
                    
                    # 确保图片不超过可用空间
                    pixmap_scaled = pixmap.scaled(
                        max_w, max_h,
                        Qt.AspectRatioMode.KeepAspectRatio,
                        Qt.TransformationMode.SmoothTransformation
                    )
                    self.setPixmap(pixmap_scaled)
                
                def resizeEvent(self, event):
                    self.updatePixmap()
                    super().resizeEvent(event)
            
            # 创建图像标签并添加到布局
            img_label = ResizableImageLabel(files[0])
            preview_layout.addWidget(img_label)
        else:
            # 如果有多张图片，使用网格布局
            from PyQt6.QtWidgets import QGridLayout
            preview_layout = QGridLayout(preview_container)
            preview_layout.setContentsMargins(5, 5, 5, 5)
            preview_layout.setSpacing(5)
            
            # 计算网格大小和缩略图尺寸
            cols = min(4, len(files))
            # 根据文件数量动态调整缩略图大小
            if len(files) <= 4:
                thumb_size = QSize(140, 140)
            elif len(files) <= 8:
                thumb_size = QSize(120, 120)
            else:
                thumb_size = QSize(100, 100)
                
            row, col = 0, 0
            
            for file in files:
                img = QPixmap(file)
                if not img.isNull():
                    img = img.scaled(thumb_size, Qt.AspectRatioMode.KeepAspectRatio, Qt.TransformationMode.SmoothTransformation)
                    img_label = QLabel()
                    img_label.setPixmap(img)
                    img_label.setFixedSize(thumb_size)
                    img_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
                    img_label.setStyleSheet("background-color: transparent;")
                    
                    preview_layout.addWidget(img_label, row, col)
                    
                    col += 1
                    if col >= cols:
                        col = 0
                        row += 1

        self.preview_layout.addWidget(preview_container)
        self.preview_widget.setStyleSheet("background-color: transparent;")
        self.preview_scroll.show()

    def mousePressEvent(self, event):
        files, _ = QFileDialog.getOpenFileNames(
            self, self.lang_manager.get_text("choose_image_dialog"), '',
            self.lang_manager.get_text("image_files")
        )
        if files:
            self.filesDropped.emit(files)

class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        
        # Initialize language manager
        self.lang_manager = LanguageManager()
        
        self.setWindowTitle(self.lang_manager.get_text("app_title"))
        self.setMinimumSize(800, 600)  # 增加默认最小尺寸
        
        # 设置主窗口样式
        self.setStyleSheet("""
            QMainWindow {
                background-color: #f8fafc;
                border-radius: 12px;
            }
            QLabel {
                color: #334155;
                font-size: 14px;
                background-color: transparent;
            }
            QPushButton {
                background-color: #6366f1;
                color: white;
                padding: 8px 16px;
                border-radius: 8px;
                font-weight: 500;
                font-size: 14px;
                min-width: 100px;
            }
            QPushButton:disabled {
                background-color: #94a3b8;
            }
            QPushButton.language-btn {
                background-color: transparent;
                color: #334155;
                border: 1px solid #e2e8f0;
                padding: 5px 10px;
                min-width: 50px;
                font-size: 13px;
            }
            QPushButton.language-btn:checked {
                background-color: #6366f1;
                color: white;
                border: none;
            }
            QProgressBar {
                height: 8px;
                border-radius: 4px;
                background: #e2e8f0;
            }
            QProgressBar::chunk {
                background-color: #6366f1;
                border-radius: 4px;
                transition: width 0.3s;
            }
            QWidget {
                font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
            }
            DropArea {
                background-color: transparent;
            }
            QScrollArea {
                background-color: transparent;
            }
            QScrollArea > QWidget > QWidget {
                background-color: transparent;
            }
            QComboBox {
                padding: 5px;
                border-radius: 4px;
                border: 1px solid #e2e8f0;
                background-color: white;
                min-width: 100px;
            }
            QComboBox::drop-down {
                subcontrol-origin: padding;
                subcontrol-position: top right;
                width: 20px;
                border-left-width: 1px;
                border-left-color: #e2e8f0;
                border-left-style: solid;
                border-top-right-radius: 3px;
                border-bottom-right-radius: 3px;
            }
        """)

        left_widget = QWidget()
        right_widget = QWidget()

        central_widget = QWidget()
        self.setCentralWidget(central_widget)
        main_layout = QHBoxLayout(central_widget)
        main_layout.setSpacing(20)
        main_layout.setContentsMargins(20, 20, 20, 20)
        
        # 左侧布局
        left_layout = QVBoxLayout(left_widget)
        left_layout.setSpacing(10)  # 减少组件间距
        
        # 添加logo和应用名称
        header_layout = QHBoxLayout()
        header_layout.setContentsMargins(0, 0, 0, 0)
        header_widget = QWidget()
        header_widget.setFixedHeight(32)  # 减小header高度
        header_widget.setLayout(header_layout)

        logo_label = QLabel()
        
        # 确保图标文件存在并正确加载
        icon_paths = ['icon.svg', 'icon.png']
        logo_loaded = False
        
        # 检查应用程序资源路径
        if getattr(sys, 'frozen', False):
            # 运行在PyInstaller打包后的环境
            application_path = sys._MEIPASS
            for icon_path in icon_paths:
                full_path = os.path.join(application_path, icon_path)
                if os.path.exists(full_path):
                    logo_pixmap = QPixmap(full_path)
                    if not logo_pixmap.isNull():
                        logo_pixmap = logo_pixmap.scaled(QSize(24, 24), 
                                                        Qt.AspectRatioMode.KeepAspectRatio, 
                                                        Qt.TransformationMode.SmoothTransformation)
                        logo_label.setPixmap(logo_pixmap)
                        logo_loaded = True
                        break
        
        # 如果在PyInstaller环境中没找到，则检查正常路径
        if not logo_loaded:
            for icon_path in icon_paths:
                if os.path.exists(icon_path):
                    logo_pixmap = QPixmap(icon_path)
                    if not logo_pixmap.isNull():
                        logo_pixmap = logo_pixmap.scaled(QSize(24, 24), 
                                                        Qt.AspectRatioMode.KeepAspectRatio, 
                                                        Qt.TransformationMode.SmoothTransformation)
                        logo_label.setPixmap(logo_pixmap)
                        logo_loaded = True
                        break
        
        if not logo_loaded:
            # 如果没有图标文件，使用文本代替
            logo_label.setText("📷")
            logo_label.setStyleSheet("font-size: 20px;")
        
        header_layout.addWidget(logo_label)

        self.app_name_label = QLabel(self.lang_manager.get_text("app_title"))
        self.app_name_label.setStyleSheet('font-size: 16px; font-weight: bold; color: #334155;')
        header_layout.addWidget(self.app_name_label)
        header_layout.addStretch()
        
        left_layout.addWidget(header_widget)

        # 创建图片区域，并让它可以扩展占据最大空间
        from PyQt6.QtWidgets import QSizePolicy
        self.drop_area = DropArea(self.lang_manager)
        self.drop_area.setMinimumHeight(350)  # 设置最小高度
        self.drop_area.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Expanding)  # 允许在两个方向上扩展
        self.drop_area.filesDropped.connect(self.handle_files_dropped)
        left_layout.addWidget(self.drop_area, 1)  # 设置伸缩因子为1，让它占据更多空间

        # 添加软件介绍
        self.intro_label = QLabel(self.lang_manager.get_text("intro_text"))
        self.intro_label.setStyleSheet('font-size: 14px; color: #334155; padding: 5px 0; text-align: center;')
        self.intro_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.intro_label.setFixedHeight(30)  # 减小高度
        left_layout.addWidget(self.intro_label)
        
        # 添加语言切换文本到左下角
        language_layout = QHBoxLayout()
        language_layout.setContentsMargins(0, 10, 0, 0)
        language_layout.setAlignment(Qt.AlignmentFlag.AlignLeft)
        
        # 使用文本标签实现语言切换
        self.cn_label = QLabel("中")
        self.cn_label.setFixedWidth(15)
        self.cn_label.setFixedHeight(15)
        self.cn_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.cn_label.setStyleSheet("QLabel { color: #64748b; font-size: 10px; }")
        self.cn_label.mousePressEvent = lambda event: self.change_language("zh_CN")
        
        # 分隔符
        separator = QLabel("/")
        separator.setFixedWidth(5)
        separator.setStyleSheet("QLabel { color: #cbd5e1; font-size: 10px; }")
        
        self.en_label = QLabel("EN")
        self.en_label.setFixedWidth(15)
        self.en_label.setFixedHeight(15)
        self.en_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.en_label.setStyleSheet("QLabel { color: #64748b; font-size: 10px; }")
        self.en_label.mousePressEvent = lambda event: self.change_language("en_US")
        
        # 根据当前语言设置样式
        if self.lang_manager.current_language == "zh_CN":
            self.cn_label.setStyleSheet("QLabel { color: #334155; font-size: 10px; font-weight: bold; }")
        else:
            self.en_label.setStyleSheet("QLabel { color: #334155; font-size: 10px; font-weight: bold; }")
        
        language_layout.addWidget(self.cn_label)
        language_layout.addWidget(separator)
        language_layout.addWidget(self.en_label)
        language_layout.addStretch()
        
        left_layout.addLayout(language_layout)
        
        # 添加左侧到主布局
        main_layout.addWidget(left_widget, 7)  # 左侧比例设为7

        # 右侧布局
        right_layout = QVBoxLayout(right_widget)
        right_layout.setSpacing(15)  # 减少间距
        
        # 添加按钮和状态区域
        button_layout = QVBoxLayout()
        button_layout.setAlignment(Qt.AlignmentFlag.AlignCenter)
        button_layout.setSpacing(10)  # 按钮之间间距
        
        self.output_btn = QPushButton(self.lang_manager.get_text("choose_output"))
        self.output_btn.clicked.connect(self.choose_output_dir)
        button_layout.addWidget(self.output_btn)
        
        self.clear_btn = QPushButton(self.lang_manager.get_text("clear_images"))
        self.clear_btn.clicked.connect(self.clear_images)
        button_layout.addWidget(self.clear_btn)
        
        self.convert_btn = QPushButton(self.lang_manager.get_text("start_convert"))
        self.convert_btn.clicked.connect(self.start_conversion)
        self.convert_btn.setEnabled(False)
        button_layout.addWidget(self.convert_btn)
        right_layout.addLayout(button_layout)
        
        self.path_label = QLabel(self.lang_manager.get_text("output_path"))
        self.path_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        right_layout.addWidget(self.path_label)
        
        self.progress_bar = QProgressBar()
        self.progress_bar.hide()
        right_layout.addWidget(self.progress_bar)
        
        self.status_label = QLabel('')
        self.status_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        right_layout.addWidget(self.status_label)
        
        # 添加伸缩空间
        right_layout.addStretch(1)
        
        # 网站链接
        link_layout = QHBoxLayout()
        self.link_label = QLabel(f'<a href="http://www.aiclubx.com" style="color: #6366f1; text-decoration: none;">{self.lang_manager.get_text("visit_website")}</a>')
        self.link_label.setOpenExternalLinks(True)
        self.link_label.setFixedHeight(30)  # 减小高度
        self.link_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        link_layout.addWidget(self.link_label)
        right_layout.addLayout(link_layout)
        
        # 添加右侧到主布局
        main_layout.addWidget(right_widget, 3)  # 右侧比例设为3

    def change_language(self, language_code):
        if self.lang_manager.set_language(language_code):
            # 更新按钮样式
            if language_code == "zh_CN":
                self.cn_label.setStyleSheet("QLabel { color: #334155; font-size: 10px; font-weight: bold; }")
                self.en_label.setStyleSheet("QLabel { color: #64748b; font-size: 10px; }")
            else:
                self.cn_label.setStyleSheet("QLabel { color: #64748b; font-size: 10px; }")
                self.en_label.setStyleSheet("QLabel { color: #334155; font-size: 10px; font-weight: bold; }")
            
            self.update_ui_texts()

    def update_ui_texts(self):
        # Update window title
        self.setWindowTitle(self.lang_manager.get_text("app_title"))
        
        # Update header
        self.app_name_label.setText(self.lang_manager.get_text("app_title"))
        
        # Update intro text
        self.intro_label.setText(self.lang_manager.get_text("intro_text"))
        
        # Update buttons
        self.output_btn.setText(self.lang_manager.get_text("choose_output"))
        self.clear_btn.setText(self.lang_manager.get_text("clear_images"))
        self.convert_btn.setText(self.lang_manager.get_text("start_convert"))
        
        # Update path label
        if hasattr(self, 'output_dir'):
            self.path_label.setText(self.lang_manager.get_text("output_path_selected").format(self.output_dir))
        else:
            self.path_label.setText(self.lang_manager.get_text("output_path"))
            
        # Update link label
        self.link_label.setText(f'<a href="http://www.aiclubx.com" style="color: #6366f1; text-decoration: none;">{self.lang_manager.get_text("visit_website")}</a>')
        
        # Update drop area
        self.drop_area.update_language()

    def choose_output_dir(self):
        directory = QFileDialog.getExistingDirectory(
            self, 
            self.lang_manager.get_text("choose_output_dialog")
        )
        if directory:
            self.output_dir = directory
            self.path_label.setText(self.lang_manager.get_text("output_path_selected").format(directory))

    def handle_files_dropped(self, files):
        if files:
            self.files = files
            self.convert_btn.setEnabled(True)

    def start_conversion(self):
        try:
            if not hasattr(self, 'files') or not self.files:
                self.status_label.setText(self.lang_manager.get_text("select_images"))
                return

            if not hasattr(self, 'output_dir'):
                self.status_label.setText(self.lang_manager.get_text("select_output"))
                return

            self.status_label.setText(self.lang_manager.get_text("converting").format(len(self.files)))
            self.progress_bar.setValue(0)
            self.progress_bar.show()
            self.drop_area.setEnabled(False)
            self.convert_btn.setEnabled(False)

            self.converter_thread = Image2JPGThread(
                self.files, 
                quality=0.85, 
                output_dir=self.output_dir,
                lang_manager=self.lang_manager
            )
            self.converter_thread.progress.connect(self.update_progress)
            self.converter_thread.finished.connect(self.conversion_finished)
            self.converter_thread.error.connect(self.show_error)
            self.converter_thread.start()
        except Exception as e:
            error_msg = self.lang_manager.get_text("conversion_error").format(str(e))
            self.status_label.setText(error_msg)
            self.drop_area.setEnabled(True)
            self.convert_btn.setEnabled(True)

    def update_progress(self, value):
        self.progress_bar.setValue(value)
        self.status_label.setText(self.lang_manager.get_text("converting_progress").format(value))

    def show_error(self, message):
        self.status_label.setText(message)

    def conversion_finished(self, converted_files):
        try:
            self.progress_bar.hide()
            self.drop_area.setEnabled(True)
            self.convert_btn.setEnabled(True)
            if converted_files:
                self.status_label.setText(self.lang_manager.get_text("conversion_success").format(len(converted_files)))
            else:
                self.status_label.setText(self.lang_manager.get_text("conversion_empty"))
            if hasattr(self, 'converter_thread'):
                self.converter_thread.quit()
                self.converter_thread.wait()
        except Exception as e:
            error_msg = self.lang_manager.get_text("error_processing").format(str(e))
            self.status_label.setText(error_msg)

    def clear_images(self):
        self.drop_area.files = []
        self.drop_area.label.show()
        self.drop_area.preview_scroll.hide()
        self.convert_btn.setEnabled(False)
        self.status_label.setText('')

def main():
    app = QApplication(sys.argv)
    window = MainWindow()
    window.show()
    sys.exit(app.exec())

if __name__ == '__main__':
    main()