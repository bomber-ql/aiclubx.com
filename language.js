// 语言切换功能
(function() {
    // 检测用户浏览器语言或已保存的语言偏好
    function detectLanguage() {
        // 优先使用保存的语言偏好
        const savedLang = localStorage.getItem('aiclubx-language');
        if (savedLang) return savedLang;
        
        // 默认使用英语
        return 'en';
    }
    
    // 切换语言
    window.switchLanguage = function(lang) {
        // 保存语言偏好
        localStorage.setItem('aiclubx-language', lang);
        
        // 显示对应语言的内容
        document.querySelectorAll('[data-lang]').forEach(element => {
            if (element.getAttribute('data-lang') === lang) {
                element.style.display = '';
            } else {
                element.style.display = 'none';
            }
        });
        
        // 更新语言切换按钮状态
        document.querySelectorAll('.lang-switch-btn').forEach(btn => {
            if (btn.getAttribute('data-switch-to') === lang) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    };
    
    // 页面加载完成后初始化语言
    document.addEventListener('DOMContentLoaded', function() {
        const currentLang = detectLanguage();
        
        // 添加语言切换按钮到导航栏，如果尚未添加
        if (!document.querySelector('.lang-switch')) {
            const navLinks = document.querySelector('.nav-links');
            if (navLinks) {
                const langSwitchLi = document.createElement('li');
                langSwitchLi.className = 'lang-switch';
                langSwitchLi.innerHTML = `
                    <button class="lang-switch-btn" data-switch-to="zh">中</button>
                    <button class="lang-switch-btn" data-switch-to="en">EN</button>
                `;
                navLinks.appendChild(langSwitchLi);
                
                // 添加点击事件
                langSwitchLi.querySelectorAll('.lang-switch-btn').forEach(btn => {
                    btn.addEventListener('click', function() {
                        switchLanguage(this.getAttribute('data-switch-to'));
                    });
                });
            }
        }
        
        // 切换到当前语言
        switchLanguage(currentLang);
    });
})();