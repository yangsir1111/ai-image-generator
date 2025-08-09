/**
 * 工具函数模块
 * 提供各种通用工具函数
 */

class Utils {
    /**
     * 防抖函数
     * @param {Function} func 要防抖的函数
     * @param {number} wait 等待时间
     * @param {boolean} immediate 是否立即执行
     */
    static debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }

    /**
     * 节流函数
     * @param {Function} func 要节流的函数
     * @param {number} limit 限制时间
     */
    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * 格式化文件大小
     * @param {number} bytes 字节数
     * @returns {string} 格式化后的文件大小
     */
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * 格式化时间
     * @param {Date|string|number} date 日期
     * @param {string} format 格式
     * @returns {string} 格式化后的时间
     */
    static formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
        const d = new Date(date);
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    }

    /**
     * 相对时间
     * @param {Date|string|number} date 日期
     * @returns {string} 相对时间
     */
    static relativeTime(date) {
        const now = new Date();
        const past = new Date(date);
        const diff = now - past;
        
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 0) {
            return `${days}天前`;
        } else if (hours > 0) {
            return `${hours}小时前`;
        } else if (minutes > 0) {
            return `${minutes}分钟前`;
        } else {
            return '刚刚';
        }
    }

    /**
     * 复制文本到剪贴板
     * @param {string} text 要复制的文本
     * @returns {Promise<boolean>} 是否成功
     */
    static async copyToClipboard(text) {
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                // 降级方案
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                const result = document.execCommand('copy');
                document.body.removeChild(textArea);
                return result;
            }
        } catch (error) {
            console.error('复制失败:', error);
            return false;
        }
    }

    /**
     * 下载文件
     * @param {string} url 文件URL
     * @param {string} filename 文件名
     */
    static downloadFile(url, filename) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * 下载图片
     * @param {string} imageUrl 图片URL
     * @param {string} filename 文件名
     */
    static async downloadImage(imageUrl, filename) {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            this.downloadFile(url, filename);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('下载图片失败:', error);
            throw error;
        }
    }

    /**
     * 图片转Base64
     * @param {File} file 图片文件
     * @returns {Promise<string>} Base64字符串
     */
    static imageToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    /**
     * Base64转Blob
     * @param {string} base64 Base64字符串
     * @returns {Blob} Blob对象
     */
    static base64ToBlob(base64) {
        const parts = base64.split(';base64,');
        const contentType = parts[0].split(':')[1];
        const raw = window.atob(parts[1]);
        const rawLength = raw.length;
        const uInt8Array = new Uint8Array(rawLength);
        
        for (let i = 0; i < rawLength; ++i) {
            uInt8Array[i] = raw.charCodeAt(i);
        }
        
        return new Blob([uInt8Array], { type: contentType });
    }

    /**
     * 压缩图片
     * @param {File} file 图片文件
     * @param {number} maxWidth 最大宽度
     * @param {number} maxHeight 最大高度
     * @param {number} quality 质量 (0-1)
     * @returns {Promise<Blob>} 压缩后的图片Blob
     */
    static compressImage(file, maxWidth = 800, maxHeight = 600, quality = 0.8) {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                let { width, height } = img;
                
                // 计算缩放比例
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
                
                if (height > maxHeight) {
                    width = (width * maxHeight) / height;
                    height = maxHeight;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(resolve, file.type, quality);
            };
            
            img.onerror = reject;
            img.src = URL.createObjectURL(file);
        });
    }

    /**
     * 显示通知
     * @param {string} message 消息
     * @param {string} type 类型 (success, error, warning, info)
     * @param {number} duration 持续时间
     */
    static showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // 添加样式
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: var(--border-radius);
            padding: 1rem;
            box-shadow: var(--shadow-lg);
            z-index: 9999;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }

    /**
     * 获取通知图标
     * @param {string} type 通知类型
     * @returns {string} 图标类名
     */
    static getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    /**
     * 确认对话框
     * @param {string} message 消息
     * @param {string} title 标题
     * @returns {Promise<boolean>} 用户选择
     */
    static async confirm(message, title = '确认') {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'modal fade show';
            modal.style.display = 'block';
            modal.innerHTML = `
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${title}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p>${message}</p>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                            <button type="button" class="btn btn-primary confirm-btn">确认</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            const confirmBtn = modal.querySelector('.confirm-btn');
            const cancelBtn = modal.querySelector('.btn-secondary');
            
            const cleanup = () => {
                document.body.removeChild(modal);
            };
            
            confirmBtn.addEventListener('click', () => {
                cleanup();
                resolve(true);
            });
            
            cancelBtn.addEventListener('click', () => {
                cleanup();
                resolve(false);
            });
            
            // 点击背景关闭
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    cleanup();
                    resolve(false);
                }
            });
        });
    }

    /**
     * 本地存储管理
     */
    static storage = {
        /**
         * 设置存储项
         * @param {string} key 键
         * @param {any} value 值
         */
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (error) {
                console.error('存储失败:', error);
            }
        },

        /**
         * 获取存储项
         * @param {string} key 键
         * @param {any} defaultValue 默认值
         * @returns {any} 存储的值
         */
        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (error) {
                console.error('读取存储失败:', error);
                return defaultValue;
            }
        },

        /**
         * 删除存储项
         * @param {string} key 键
         */
        remove(key) {
            try {
                localStorage.removeItem(key);
            } catch (error) {
                console.error('删除存储失败:', error);
            }
        },

        /**
         * 清空所有存储
         */
        clear() {
            try {
                localStorage.clear();
            } catch (error) {
                console.error('清空存储失败:', error);
            }
        },

        /**
         * 获取存储大小
         * @returns {number} 存储大小（字节）
         */
        getSize() {
            let size = 0;
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    size += localStorage[key].length + key.length;
                }
            }
            return size;
        }
    };

    /**
     * 验证工具
     */
    static validate = {
        /**
         * 验证邮箱
         * @param {string} email 邮箱
         * @returns {boolean} 是否有效
         */
        email(email) {
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return regex.test(email);
        },

        /**
         * 验证URL
         * @param {string} url URL
         * @returns {boolean} 是否有效
         */
        url(url) {
            try {
                new URL(url);
                return true;
            } catch {
                return false;
            }
        },

        /**
         * 验证手机号
         * @param {string} phone 手机号
         * @returns {boolean} 是否有效
         */
        phone(phone) {
            const regex = /^1[3-9]\d{9}$/;
            return regex.test(phone);
        },

        /**
         * 验证密码强度
         * @param {string} password 密码
         * @returns {object} 强度信息
         */
        passwordStrength(password) {
            const result = {
                score: 0,
                feedback: []
            };

            if (password.length >= 8) result.score++;
            else result.feedback.push('密码长度至少8位');

            if (/[a-z]/.test(password)) result.score++;
            else result.feedback.push('需要包含小写字母');

            if (/[A-Z]/.test(password)) result.score++;
            else result.feedback.push('需要包含大写字母');

            if (/\d/.test(password)) result.score++;
            else result.feedback.push('需要包含数字');

            if (/[^A-Za-z0-9]/.test(password)) result.score++;
            else result.feedback.push('需要包含特殊字符');

            return result;
        }
    };

    /**
     * 字符串工具
     */
    static string = {
        /**
         * 截断字符串
         * @param {string} str 字符串
         * @param {number} length 长度
         * @param {string} suffix 后缀
         * @returns {string} 截断后的字符串
         */
        truncate(str, length, suffix = '...') {
            if (str.length <= length) return str;
            return str.substring(0, length) + suffix;
        },

        /**
         * 首字母大写
         * @param {string} str 字符串
         * @returns {string} 首字母大写的字符串
         */
        capitalize(str) {
            return str.charAt(0).toUpperCase() + str.slice(1);
        },

        /**
         * 驼峰转连字符
         * @param {string} str 字符串
         * @returns {string} 连字符字符串
         */
        kebabCase(str) {
            return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
        },

        /**
         * 连字符转驼峰
         * @param {string} str 字符串
         * @returns {string} 驼峰字符串
         */
        camelCase(str) {
            return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        }
    };

    /**
     * 数组工具
     */
    static array = {
        /**
         * 数组去重
         * @param {Array} arr 数组
         * @returns {Array} 去重后的数组
         */
        unique(arr) {
            return [...new Set(arr)];
        },

        /**
         * 数组分组
         * @param {Array} arr 数组
         * @param {Function} keyFunc 分组函数
         * @returns {Object} 分组结果
         */
        groupBy(arr, keyFunc) {
            return arr.reduce((groups, item) => {
                const key = keyFunc(item);
                if (!groups[key]) groups[key] = [];
                groups[key].push(item);
                return groups;
            }, {});
        },

        /**
         * 数组随机排序
         * @param {Array} arr 数组
         * @returns {Array} 随机排序后的数组
         */
        shuffle(arr) {
            const shuffled = [...arr];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        }
    };
}

// 导出工具类
window.Utils = Utils; 