import Storage from './storage.js';
import { initSlider } from './slider.js';
import { createQQModule } from './qq.js';
import { createThemeModule } from './theme.js';
import { createAPIModule } from './api.js';

const { createApp, ref, reactive, onMounted, watch, computed } = Vue;

createApp({
    setup() {
        // --- 1. 基础数据状态 ---
        const currentTime = ref('--:--');
        const currentDate = ref('Loading...');
        
        // --- 2. 用户与个性化 (持久化) ---
        const user = reactive(Storage.load('store_user', {
            name: 'Babe',
            bio: '点击编辑签名'
        }));

        const images = reactive(Storage.load('store_images', {
            avatar: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=200',
            photo: 'https://images.unsplash.com/photo-1516961642265-531546e84af2?q=80&w=300',
            live: 'https://images.unsplash.com/photo-1614726365723-49cfae92782f?q=80&w=600',
            music: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?q=80&w=500'
        }));

        // --- 3. 备忘录数据 (持久化) ---
        const memos = reactive(Storage.load('store_memos', [
            { text: '整理世界书设定', done: false },
            { text: '更新小说章节', done: false },
            { text: '喝杯热美式 ☕', done: true }
        ]));

        // --- 4. App 状态 ---
        const currentApp = ref(null);
        const placeholderTitle = ref('App');

        // 应用列表定义
        const apps = reactive([
            { id: 'qq', name: 'QQ', icon: 'ri-qq-fill', styleClass: 'icon-blue', iconStyle: {} },
            { id: 'couple', name: '恋爱空间', icon: 'ri-heart-fill', styleClass: 'icon-red', iconStyle: {} },
            { id: 'worldbook', name: '世界书', icon: 'ri-book-fill', styleClass: 'icon-green', iconStyle: {} },
            { id: 'novel', name: '小说', icon: 'ri-book-open-fill', styleClass: 'icon-orange', iconStyle: {} },
            { id: 'theme', name: '主题', icon: 'ri-palette-fill', styleClass: 'icon-purple', iconStyle: {} },
            { id: 'store', name: '商店', icon: 'ri-shopping-bag-fill', styleClass: 'icon-blue', iconStyle: {} },
            { id: 'game', name: '游戏', icon: 'ri-gamepad-fill', styleClass: 'icon-yellow', iconStyle: {} },
            { id: 'weibo', name: '微博', icon: 'ri-weibo-fill', styleClass: 'icon-red', iconStyle: {} },
            { id: 'payment', name: '支付', icon: 'ri-wallet-fill', styleClass: 'icon-teal', iconStyle: {} }
        ]);

        const dockApps = reactive([
            { id: 'phone', name: '电话', icon: 'ri-phone-fill', iconStyle: {} },
            { id: 'message', name: '信息', icon: 'ri-message-3-fill', iconStyle: {} },
            { id: 'safari', name: '浏览器', icon: 'ri-safari-fill', iconStyle: {} },
            { id: 'api', name: 'API设置', icon: 'ri-settings-4-fill', iconStyle: {} }
        ]);

        const currentAppTitle = computed(() => {
            if (currentApp.value === 'chat') return 'AI 聊天';
            if (currentApp.value === 'api') return 'API 设置';
            if (currentApp.value === 'theme') return '主题美化';
            if (placeholderTitle.value && placeholderTitle.value !== 'App') return placeholderTitle.value;
            const allApps = [...apps, ...dockApps];
            const found = allApps.find(a => a.id === currentApp.value);
            return found ? found.name : 'App';
        });

        const fileAvatar = ref(null);
        const filePhoto = ref(null);
        const fileLive = ref(null);
        const fileMusic = ref(null);
        const fileWallpaper = ref(null);
        const fileImportTheme = ref(null);
        const fileAppIcon = ref(null);
        const sliderRef = ref(null);

        const updateTime = () => {
            const now = new Date();
            currentTime.value = now.toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
            currentDate.value = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'long' });
        };

        const editName = () => {
            const val = prompt("修改昵称:", user.name);
            if(val) user.name = val;
        };
        
        const editBio = () => {
            const val = prompt("修改个性签名:", user.bio);
            if(val) user.bio = val;
        };

        const selectedAppId = ref(null);

        // 创建模块实例
        const qqModule = createQQModule();
        const themeModule = createThemeModule();
        const apiModule = createAPIModule();

        const triggerUpload = (type, appId = null) => {
            if (type === 'appIcon') {
                selectedAppId.value = appId;
                fileAppIcon.value.click();
            } else if (type === 'characterAvatar') {
                qqModule.fileCharacterAvatar.value.click();
            } else {
                const fileInputs = {
                    avatar: fileAvatar,
                    photo: filePhoto,
                    live: fileLive,
                    music: fileMusic,
                    wallpaper: fileWallpaper,
                    importTheme: fileImportTheme
                };
                if (fileInputs[type]) {
                    fileInputs[type].value.click();
                }
            }
        };

        const handleFileChange = (e, type) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (evt) => {
                if (type === 'wallpaper') {
                    themeModule.themeSettings.wallpaperUrl = evt.target.result;
                } else if (type === 'appIcon' && selectedAppId.value) {
                    const allApps = [...apps, ...dockApps];
                    const app = allApps.find(a => a.id === selectedAppId.value);
                    if (app) {
                        app.iconStyle = { 
                            backgroundImage: `url(${evt.target.result})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center'
                        };
                        app.icon = '';
                    }
                    selectedAppId.value = null;
                } else {
                    images[type] = evt.target.result;
                }
            };
            reader.readAsDataURL(file);
        };

        const toggleMemo = (index) => {
            memos[index].done = !memos[index].done;
        };

        const openApp = (id, title = '') => {
            currentApp.value = id;
            if(title) placeholderTitle.value = title;
            if (id === 'qq') {
                qqModule.qqTab.value = 'chat';
                qqModule.currentChatId.value = null;
            }
        };
        
        const closeApp = () => {
            if (qqModule.isWorldBookSelectionMode.value && qqModule.previousApp) {
                currentApp.value = qqModule.previousApp;
                qqModule.previousApp = null;
            } else {
                currentApp.value = null;
            }
            qqModule.currentChatId.value = null;
        };

        const isCurrentChatCharacter = computed(() => {
            if (!qqModule.currentChatId.value) return false;
            const chat = qqModule.qqChats.find(c => c.id === qqModule.currentChatId.value);
            return chat ? !!chat.isCharacterCard : false;
        });

        // 包装QQ模块方法以传递必要的依赖
        const wrappedSendMessage = () => qqModule.sendMessage(apiModule.apiSettings);
        const wrappedPublishMoment = () => qqModule.publishMoment(user, images);
        const wrappedOpenWorldBookSelector = () => qqModule.openWorldBookSelector(openApp);
        const wrappedHandleWorldBookEntryClick = (entry) => qqModule.handleWorldBookEntryClick(entry, closeApp);
        const wrappedHandleFileChange = (e, type) => qqModule.handleFileChange(e, type, images, qqModule.qqChats, qqModule.currentChatId);
        const wrappedSaveAllSettings = () => themeModule.saveAllSettings(user, images, memos);

        onMounted(() => {
            updateTime();
            setInterval(updateTime, 1000);
            initSlider(sliderRef.value);
            themeModule.applyTheme();
        });

        watch(user, (newVal) => Storage.save('store_user', newVal));
        watch(images, (newVal) => Storage.save('store_images', newVal));
        watch(memos, (newVal) => Storage.save('store_memos', newVal));

        return {
            // 基础状态
            currentTime, 
            currentDate,
            user, 
            images, 
            memos,
            apps, 
            dockApps, 
            currentAppTitle,
            currentApp, 
            placeholderTitle,
            
            // 文件引用
            fileAvatar, 
            filePhoto, 
            fileLive, 
            fileMusic, 
            sliderRef, 
            fileWallpaper, 
            fileImportTheme, 
            fileAppIcon,
            
            // 基础方法
            editName, 
            editBio,
            triggerUpload, 
            handleFileChange,
            toggleMemo, 
            openApp, 
            closeApp,
            isCurrentChatCharacter,
            
            // API模块
            ...apiModule,
            
            // 主题模块
            ...themeModule,
            saveAllSettings: wrappedSaveAllSettings,
            
            // QQ模块
            ...qqModule,
            sendMessage: wrappedSendMessage,
            publishMoment: wrappedPublishMoment,
            openWorldBookSelector: wrappedOpenWorldBookSelector,
            handleWorldBookEntryClick: wrappedHandleWorldBookEntryClick,
            handleFileChange: wrappedHandleFileChange
        };
    }
}).mount('#app');
