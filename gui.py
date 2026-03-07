import sys
from PyQt6.QtWidgets import (QApplication, QMainWindow, QWidget, QHBoxLayout, 
                            QVBoxLayout, QLabel, QPushButton, QLineEdit, 
                            QCheckBox, QFrame, QGraphicsDropShadowEffect, QGraphicsOpacityEffect)
from PyQt6.QtCore import (Qt, QPropertyAnimation, QEasingCurve, pyqtSignal, QPoint, 
                         QTimer, QParallelAnimationGroup, QSequentialAnimationGroup)
from PyQt6.QtGui import (QFont, QPixmap, QPainter, QColor, QLinearGradient, QPen, 
                        QCursor, QPalette, QBrush, QRadialGradient)

class FloatingParticle(QLabel):
    """Animated floating particle for background effect"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setFixedSize(4, 4)
        self.setStyleSheet("""
            QLabel {
                background-color: rgba(255, 0, 0, 100);
                border-radius: 2px;
            }
        """)
        
        # Animation setup
        self.animation = QPropertyAnimation(self, b"pos")
        self.animation.setDuration(8000)
        self.animation.setEasingCurve(QEasingCurve.Type.InOutSine)
        self.animation.finished.connect(self.restart_animation)
        
    def start_floating(self, start_pos, end_pos):
        self.move(start_pos)
        self.animation.setStartValue(start_pos)
        self.animation.setEndValue(end_pos)
        self.animation.start()
        
    def restart_animation(self):
        # Reverse the animation for continuous floating
        start = self.animation.endValue()
        end = self.animation.startValue()
        self.animation.setStartValue(start)
        self.animation.setEndValue(end)
        self.animation.start()

class PulsingWidget(QWidget):
    """Widget with subtle pulsing glow effect"""
    
    def __init__(self, child_widget):
        super().__init__()
        self.child_widget = child_widget
        
        layout = QVBoxLayout(self)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.addWidget(child_widget)
        
        # Glow effect
        self.glow_effect = QGraphicsDropShadowEffect()
        self.glow_effect.setBlurRadius(20)
        self.glow_effect.setColor(QColor(255, 0, 0, 50))
        self.glow_effect.setOffset(0, 0)
        self.setGraphicsEffect(self.glow_effect)
        
        # Pulsing animation
        self.pulse_animation = QPropertyAnimation(self.glow_effect, b"color")
        self.pulse_animation.setDuration(2000)
        self.pulse_animation.setStartValue(QColor(255, 0, 0, 30))
        self.pulse_animation.setEndValue(QColor(255, 0, 0, 80))
        self.pulse_animation.setEasingCurve(QEasingCurve.Type.InOutSine)
        self.pulse_animation.finished.connect(self.reverse_pulse)
        
    def start_pulsing(self):
        self.pulse_animation.start()
        
    def reverse_pulse(self):
        start = self.pulse_animation.endValue()
        end = self.pulse_animation.startValue()
        self.pulse_animation.setStartValue(start)
        self.pulse_animation.setEndValue(end)
        self.pulse_animation.start()

class CustomTitleBar(QWidget):
    """Enhanced custom title bar with better styling"""
    
    minimize_clicked = pyqtSignal()
    close_clicked = pyqtSignal()
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.parent_window = parent
        self.setFixedHeight(45)
        self.setStyleSheet("""
            QWidget {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #1a1a1a, stop:1 #0d0d0d);
                border-bottom: 2px solid qlineargradient(x1:0, y1:0, x2:1, y2:0,
                    stop:0 #FF0000, stop:0.5 #333333, stop:1 #FF0000);
            }
        """)
        
        self.dragging = False
        self.drag_start_position = QPoint()
        self.setup_ui()
    
    def setup_ui(self):
        layout = QHBoxLayout(self)
        layout.setContentsMargins(20, 0, 15, 0)
        layout.setSpacing(0)
        
        # Enhanced title section
        title_layout = QHBoxLayout()
        
        # Glowing BW icon
        icon_label = QLabel()
        icon_label.setFixedSize(28, 28)
        icon_label.setStyleSheet("""
            QLabel {
                background: qlineargradient(x1:0, y1:0, x2:1, y2:1,
                    stop:0 #FF0000, stop:1 #CC0000);
                border-radius: 14px;
                color: white;
                font-weight: bold;
                font-size: 14px;
                border: 2px solid #FF3333;
            }
        """)
        icon_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        icon_label.setText("BW")
        
        # Icon glow effect
        icon_glow = QGraphicsDropShadowEffect()
        icon_glow.setBlurRadius(15)
        icon_glow.setColor(QColor(255, 0, 0, 150))
        icon_glow.setOffset(0, 0)
        icon_label.setGraphicsEffect(icon_glow)
        
        title_label = QLabel("Black Worm Admin")
        title_label.setStyleSheet("""
            QLabel {
                color: #ffffff;
                font-size: 16px;
                font-weight: 700;
                margin-left: 12px;
                background: transparent;
                border: none;
            }
        """)
        
        title_layout.addWidget(icon_label)
        title_layout.addWidget(title_label)
        title_layout.addStretch()
        
        layout.addLayout(title_layout)
        layout.addStretch()
        
        # Enhanced window control buttons
        self.minimize_btn = self.create_title_button("─", "#2980b9", "#3498db")
        self.close_btn = self.create_title_button("✕", "#c0392b", "#e74c3c")
        
        self.minimize_btn.clicked.connect(self.minimize_clicked.emit)
        self.close_btn.clicked.connect(self.close_clicked.emit)
        
        layout.addWidget(self.minimize_btn)
        layout.addWidget(self.close_btn)
    
    def create_title_button(self, text, normal_color, hover_color):
        btn = QPushButton(text)
        btn.setFixedSize(45, 35)
        btn.setStyleSheet(f"""
            QPushButton {{
                background-color: transparent;
                color: #cccccc;
                border: none;
                font-size: 16px;
                font-weight: bold;
                border-radius: 4px;
                margin: 2px;
            }}
            QPushButton:hover {{
                background-color: {hover_color};
                color: white;
            }}
            QPushButton:pressed {{
                background-color: {normal_color};
            }}
        """)
        btn.setCursor(QCursor(Qt.CursorShape.PointingHandCursor))
        return btn
    
    def mousePressEvent(self, event):
        if event.button() == Qt.MouseButton.LeftButton:
            self.dragging = True
            self.drag_start_position = event.globalPosition().toPoint() - self.parent_window.frameGeometry().topLeft()
    
    def mouseMoveEvent(self, event):
        if self.dragging and event.buttons() == Qt.MouseButton.LeftButton:
            self.parent_window.move(event.globalPosition().toPoint() - self.drag_start_position)
    
    def mouseReleaseEvent(self, event):
        self.dragging = False

class EnhancedLineEdit(QLineEdit):
    """Enhanced line edit with better animations and styling"""
    
    def __init__(self, placeholder="", is_password=False):
        super().__init__()
        self.setPlaceholderText(placeholder)
        if is_password:
            self.setEchoMode(QLineEdit.EchoMode.Password)
        
        self.setFixedHeight(55)
        self.setStyleSheet("""
            QLineEdit {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #2a2a2a, stop:1 #1f1f1f);
                border: 2px solid #404040;
                border-radius: 10px;
                padding: 15px 20px;
                font-size: 15px;
                color: #ffffff;
                font-weight: 500;
                selection-background-color: #FF0000;
            }
            QLineEdit:focus {
                border: 2px solid #FF0000;
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #333333, stop:1 #252525);
            }
            QLineEdit::placeholder {
                color: #888888;
                font-weight: 400;
            }
        """)
        
        # Enhanced glow effect
        self.glow_effect = QGraphicsDropShadowEffect()
        self.glow_effect.setBlurRadius(0)
        self.glow_effect.setColor(QColor(255, 0, 0, 0))
        self.glow_effect.setOffset(0, 0)
        self.setGraphicsEffect(self.glow_effect)
        
        # Focus animation
        self.focus_animation = QPropertyAnimation(self.glow_effect, b"blurRadius")
        self.focus_animation.setDuration(200)
        self.focus_animation.setEasingCurve(QEasingCurve.Type.OutCubic)
        
        self.color_animation = QPropertyAnimation(self.glow_effect, b"color")
        self.color_animation.setDuration(200)
        self.color_animation.setEasingCurve(QEasingCurve.Type.OutCubic)
    
    def focusInEvent(self, event):
        super().focusInEvent(event)
        self.focus_animation.setStartValue(0)
        self.focus_animation.setEndValue(20)
        self.color_animation.setStartValue(QColor(255, 0, 0, 0))
        self.color_animation.setEndValue(QColor(255, 0, 0, 120))
        
        self.focus_animation.start()
        self.color_animation.start()
    
    def focusOutEvent(self, event):
        super().focusOutEvent(event)
        self.focus_animation.setStartValue(20)
        self.focus_animation.setEndValue(0)
        self.color_animation.setStartValue(QColor(255, 0, 0, 120))
        self.color_animation.setEndValue(QColor(255, 0, 0, 0))
        
        self.focus_animation.start()
        self.color_animation.start()

class EnhancedButton(QPushButton):
    """Enhanced button with better hover effects and styling"""
    
    def __init__(self, text):
        super().__init__(text)
        self.default_text = text
        self.setFixedHeight(60)
        
        self.setStyleSheet("""
            QPushButton {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #FF0000, stop:0.5 #E50000, stop:1 #CC0000);
                border: 2px solid #FF3333;
                border-radius: 12px;
                color: white;
                font-size: 18px;
                font-weight: 700;
                padding: 18px;
                letter-spacing: 1px;
            }
            QPushButton:hover {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #FF3333, stop:0.5 #FF1111, stop:1 #DD0000);
                border: 2px solid #FF5555;
            }
            QPushButton:pressed {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #CC0000, stop:0.5 #BB0000, stop:1 #AA0000);
                border: 2px solid #CC2222;
            }
            QPushButton:disabled {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #666666, stop:1 #444444);
                border: 2px solid #555555;
                color: #888888;
            }
        """)
        
        self.setCursor(QCursor(Qt.CursorShape.PointingHandCursor))
        
        # Enhanced shadow effect
        shadow = QGraphicsDropShadowEffect()
        shadow.setBlurRadius(25)
        shadow.setColor(QColor(255, 0, 0, 100))
        shadow.setOffset(0, 6)
        self.setGraphicsEffect(shadow)
        
        # Hover animation for shadow
        self.shadow_animation = QPropertyAnimation(shadow, b"blurRadius")
        self.shadow_animation.setDuration(200)
        self.shadow_animation.setEasingCurve(QEasingCurve.Type.OutCubic)
        
    def enterEvent(self, event):
        super().enterEvent(event)
        self.shadow_animation.setStartValue(25)
        self.shadow_animation.setEndValue(35)
        self.shadow_animation.start()
        
    def leaveEvent(self, event):
        super().leaveEvent(event)
        self.shadow_animation.setStartValue(35)
        self.shadow_animation.setEndValue(25)
        self.shadow_animation.start()

class BlackWormAdminEnhanced(QMainWindow):
    """Enhanced main application window with improved visuals"""
    
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Black Worm Admin")
        self.setFixedSize(1200, 750)
        self.setWindowFlags(Qt.WindowType.FramelessWindowHint)
        
        # Enhanced main stylesheet
        self.setStyleSheet("""
            QMainWindow {
                background: qradialgradient(cx:0.5, cy:0.5, radius:1.0,
                    stop:0 #1a1a1a, stop:0.8 #151515, stop:1 #0d0d0d);
            }
        """)
        
        self.floating_particles = []
        self.setup_ui()
        self.center_window()
        self.create_floating_particles()
    
    def create_floating_particles(self):
        """Create animated floating particles for background effect"""
        import random
        
        for i in range(15):
            particle = FloatingParticle(self)
            start_x = random.randint(50, self.width() - 50)
            start_y = random.randint(100, self.height() - 100)
            end_x = random.randint(50, self.width() - 50)
            end_y = random.randint(100, self.height() - 100)
            
            particle.start_floating(QPoint(start_x, start_y), QPoint(end_x, end_y))
            self.floating_particles.append(particle)
    
    def setup_ui(self):
        central_widget = QWidget()
        self.setCentralWidget(central_widget)
        
        main_layout = QVBoxLayout(central_widget)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)
        
        # Enhanced title bar
        title_bar = CustomTitleBar(self)
        title_bar.minimize_clicked.connect(self.showMinimized)
        title_bar.close_clicked.connect(self.close)
        main_layout.addWidget(title_bar)
        
        # Content area
        content_widget = QWidget()
        content_layout = QHBoxLayout(content_widget)
        content_layout.setContentsMargins(0, 0, 0, 0)
        content_layout.setSpacing(0)
        
        # Enhanced panels
        left_panel = self.create_enhanced_left_panel()
        content_layout.addWidget(left_panel, 35)
        
        right_panel = self.create_enhanced_right_panel()
        content_layout.addWidget(right_panel, 65)
        
        main_layout.addWidget(content_widget)
    
    def create_enhanced_left_panel(self):
        """Create enhanced left branding panel"""
        panel = QFrame()
        panel.setStyleSheet("""
            QFrame {
                background: qlineargradient(x1:0, y1:0, x2:1, y2:1,
                    stop:0 #1a1a1a, stop:0.3 #0f0f0f, stop:0.7 #1a1a1a, stop:1 #0d0d0d);
                border-right: 3px solid qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #FF0000, stop:0.5 #333333, stop:1 #FF0000);
            }
        """)
        
        layout = QVBoxLayout(panel)
        layout.setContentsMargins(50, 80, 50, 50)
        layout.setSpacing(40)
        
        # Enhanced logo with pulsing effect
        logo_container = QWidget()
        logo_layout = QVBoxLayout(logo_container)
        logo_layout.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        logo = QLabel("BW")
        logo.setStyleSheet("""
            QLabel {
                background: qradialgradient(cx:0.5, cy:0.5, radius:0.8,
                    stop:0 #FF3333, stop:0.7 #FF0000, stop:1 #CC0000);
                border-radius: 50px;
                color: white;
                font-size: 42px;
                font-weight: 900;
                min-width: 100px;
                min-height: 100px;
                border: 4px solid #FF5555;
            }
        """)
        logo.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        # Enhanced logo glow with pulsing
        pulsing_logo = PulsingWidget(logo)
        pulsing_logo.start_pulsing()
        
        logo_layout.addWidget(pulsing_logo)
        layout.addWidget(logo_container)
        
        # Enhanced title with gradient text effect
        title = QLabel("Black Worm Admin")
        title.setStyleSheet("""
            QLabel {
                color: qlineargradient(x1:0, y1:0, x2:1, y2:0,
                    stop:0 #ffffff, stop:0.5 #FF0000, stop:1 #ffffff);
                font-size: 32px;
                font-weight: 800;
                margin-bottom: 15px;
                letter-spacing: 2px;
            }
        """)
        title.setAlignment(Qt.AlignmentFlag.AlignCenter)
        layout.addWidget(title)
        
        # Enhanced subtitle
        subtitle = QLabel("Secure Admin Panel for Black Worm API")
        subtitle.setStyleSheet("""
            QLabel {
                color: #aaaaaa;
                font-size: 16px;
                font-weight: 500;
                margin-bottom: 40px;
                letter-spacing: 1px;
            }
        """)
        subtitle.setAlignment(Qt.AlignmentFlag.AlignCenter)
        subtitle.setWordWrap(True)
        layout.addWidget(subtitle)
        
        # Enhanced security features
        features = [
            "🔐 End-to-end encryption",
            "🎫 Token-based authentication", 
            "💻 Hardware validation",
            "🛡️ Secure license management",
            "🔒 Protected admin access"
        ]
        
        features_widget = QWidget()
        features_layout = QVBoxLayout(features_widget)
        features_layout.setSpacing(20)
        
        for feature in features:
            feature_widget = QWidget()
            feature_layout = QHBoxLayout(feature_widget)
            feature_layout.setContentsMargins(10, 0, 0, 0)
            
            bullet = QLabel("●")
            bullet.setStyleSheet("""
                QLabel {
                    color: #FF0000;
                    font-size: 14px;
                    font-weight: bold;
                }
            """)
            bullet.setFixedWidth(25)
            
            text = QLabel(feature)
            text.setStyleSheet("""
                QLabel {
                    color: #dddddd;
                    font-size: 15px;
                    font-weight: 500;
                    line-height: 1.6;
                }
            """)
            
            feature_layout.addWidget(bullet)
            feature_layout.addWidget(text)
            feature_layout.addStretch()
            
            features_layout.addWidget(feature_widget)
        
        layout.addWidget(features_widget)
        layout.addStretch()
        
        # Enhanced version with glow
        version = QLabel("v1.0.0 - Enhanced Edition")
        version.setStyleSheet("""
            QLabel {
                color: #777777;
                font-size: 13px;
                font-weight: 600;
                margin-top: 30px;
                letter-spacing: 1px;
            }
        """)
        version.setAlignment(Qt.AlignmentFlag.AlignCenter)
        layout.addWidget(version)
        
        return panel
    
    def create_enhanced_right_panel(self):
        """Create enhanced right login panel"""
        panel = QFrame()
        panel.setStyleSheet("""
            QFrame {
                background: qlineargradient(x1:0, y1:0, x2:1, y2:1,
                    stop:0 #1a1a1a, stop:1 #151515);
            }
        """)
        
        layout = QVBoxLayout(panel)
        layout.setContentsMargins(80, 80, 80, 80)
        layout.setAlignment(Qt.AlignmentFlag.AlignCenter)
        
        # Enhanced login card
        card = QFrame()
        card.setStyleSheet("""
            QFrame {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #2a2a2a, stop:0.5 #222222, stop:1 #1a1a1a);
                border-radius: 20px;
                border: 2px solid #333333;
            }
        """)
        
        # Enhanced card shadow
        card_shadow = QGraphicsDropShadowEffect()
        card_shadow.setBlurRadius(40)
        card_shadow.setColor(QColor(0, 0, 0, 150))
        card_shadow.setOffset(0, 10)
        card.setGraphicsEffect(card_shadow)
        
        card_layout = QVBoxLayout(card)
        card_layout.setContentsMargins(60, 60, 60, 60)
        card_layout.setSpacing(30)
        
        # Enhanced login header
        header = QLabel("Admin Login")
        header.setStyleSheet("""
            QLabel {
                color: #ffffff;
                font-size: 36px;
                font-weight: 800;
                margin-bottom: 15px;
                letter-spacing: 2px;
            }
        """)
        header.setAlignment(Qt.AlignmentFlag.AlignCenter)
        card_layout.addWidget(header)
        
        # Enhanced subtitle
        subtitle = QLabel("Enter your credentials to access the admin panel")
        subtitle.setStyleSheet("""
            QLabel {
                color: #aaaaaa;
                font-size: 16px;
                font-weight: 500;
                margin-bottom: 25px;
                letter-spacing: 0.5px;
            }
        """)
        subtitle.setAlignment(Qt.AlignmentFlag.AlignCenter)
        card_layout.addWidget(subtitle)
        
        # Enhanced input fields
        self.username_field = EnhancedLineEdit("Username")
        card_layout.addWidget(self.username_field)
        
        # Enhanced password field container
        password_container = QWidget()
        password_layout = QHBoxLayout(password_container)
        password_layout.setContentsMargins(0, 0, 0, 0)
        password_layout.setSpacing(15)
        
        self.password_field = EnhancedLineEdit("Password", is_password=True)
        password_layout.addWidget(self.password_field)
        
        # Enhanced show/hide button
        self.show_password_btn = QPushButton("SHOW")
        self.show_password_btn.setFixedSize(70, 55)
        self.show_password_btn.setStyleSheet("""
            QPushButton {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #404040, stop:1 #333333);
                border: 2px solid #555555;
                border-radius: 10px;
                color: #cccccc;
                font-size: 12px;
                font-weight: 700;
                letter-spacing: 1px;
            }
            QPushButton:hover {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #555555, stop:1 #444444);
                border-color: #666666;
                color: #ffffff;
            }
            QPushButton:pressed {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #333333, stop:1 #222222);
            }
        """)
        self.show_password_btn.setCursor(QCursor(Qt.CursorShape.PointingHandCursor))
        self.show_password_btn.clicked.connect(self.toggle_password_visibility)
        
        password_layout.addWidget(self.show_password_btn)
        card_layout.addWidget(password_container)
        
        # Enhanced options row
        options_widget = QWidget()
        options_layout = QHBoxLayout(options_widget)
        options_layout.setContentsMargins(0, 0, 0, 0)
        
        # Enhanced checkbox
        self.remember_checkbox = QCheckBox("Remember me")
        self.remember_checkbox.setStyleSheet("""
            QCheckBox {
                color: #dddddd;
                font-size: 14px;
                font-weight: 500;
                spacing: 10px;
                letter-spacing: 0.5px;
            }
            QCheckBox::indicator {
                width: 20px;
                height: 20px;
                border-radius: 5px;
                border: 2px solid #555555;
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #2a2a2a, stop:1 #1f1f1f);
            }
            QCheckBox::indicator:checked {
                background: qlineargradient(x1:0, y1:0, x2:0, y2:1,
                    stop:0 #FF0000, stop:1 #CC0000);
                border-color: #FF3333;
            }
            QCheckBox::indicator:hover {
                border-color: #777777;
            }
        """)
        
        # Enhanced forgot password link
        forgot_link = QLabel('<a href="#" style="color: #888888; text-decoration: none;">Forgot password?</a>')
        forgot_link.setStyleSheet("""
            QLabel {
                font-size: 14px;
                font-weight: 500;
            }
            QLabel a:hover {
                color: #aaaaaa !important;
            }
        """)
        forgot_link.linkActivated.connect(lambda: print("Forgot password clicked"))
        
        options_layout.addWidget(self.remember_checkbox)
        options_layout.addStretch()
        options_layout.addWidget(forgot_link)
        
        card_layout.addWidget(options_widget)
        
        # Enhanced login button
        self.login_btn = EnhancedButton("🔓 Unlock Admin Panel")
        self.login_btn.clicked.connect(self.handle_login)
        card_layout.addWidget(self.login_btn)
        
        layout.addWidget(card)
        return panel
    
    def toggle_password_visibility(self):
        """Toggle password field visibility"""
        if self.password_field.echoMode() == QLineEdit.EchoMode.Password:
            self.password_field.setEchoMode(QLineEdit.EchoMode.Normal)
            self.show_password_btn.setText("HIDE")
        else:
            self.password_field.setEchoMode(QLineEdit.EchoMode.Password)
            self.show_password_btn.setText("SHOW")
    
    def handle_login(self):
        """Enhanced login handling with animation"""
        username = self.username_field.text()
        password = self.password_field.text()
        
        if not username or not password:
            self.show_message("Please enter both username and password")
            return
        
        # Enhanced login animation
        self.login_btn.setText("🔄 Authenticating...")
        self.login_btn.setEnabled(False)
        
        # Simulate authentication process
        QTimer.singleShot(1500, self.complete_login)
    
    def complete_login(self):
        """Complete the login process"""
        username = self.username_field.text()
        self.login_btn.setText("✅ Access Granted!")
        
        # Reset after showing success
        QTimer.singleShot(1000, lambda: (
            self.login_btn.setText("🔓 Unlock Admin Panel"),
            self.login_btn.setEnabled(True),
            self.show_message(f"Welcome, {username}! Access granted to Black Worm Admin Panel.")
        ))
    
    def show_message(self, message):
        """Enhanced message display"""
        print(f"🔔 Black Worm Admin: {message}")
    
    def center_window(self):
        """Center the window on screen"""
        screen = QApplication.primaryScreen().geometry()
        window = self.geometry()
        x = (screen.width() - window.width()) // 2
        y = (screen.height() - window.height()) // 2
        self.move(x, y)

def main():
    app = QApplication(sys.argv)
    
    # Enhanced application properties
    app.setApplicationName("Black Worm Admin - Enhanced")
    app.setApplicationVersion("1.0.0 Enhanced")
    app.setOrganizationName("Black Worm Technologies")
    
    # Set application style
    app.setStyle('Fusion')
    
    # Create and show the enhanced window
    window = BlackWormAdminEnhanced()
    window.show()
    
    sys.exit(app.exec())

if __name__ == "__main__":
    main()