// QQ App 模块
import Storage from './storage.js';

export function createQQModule() {
    const { ref, reactive, watch } = Vue;

    // QQ 相关状态
    const qqTab = ref('chat');
    const showQQFabMenu = ref(false);
    const qqChats = reactive(Storage.load('store_qq_chats', [
        { id: 1, name: 'AI助手小美', lastMessage: '有什么可以帮你的吗？', time: '10:30', avatar: '' },
        { id: 2, name: '智能伙伴小智', lastMessage: '今天天气不错呢', time: '昨天', avatar: '' }
    ]));
    
    const qqMoments = reactive(Storage.load('store_qq_moments', [
        { id: 1, author: 'AI助手小美', content: '今天学习了新的知识，感觉很充实！', time: '2小时前', likes: 12, comments: 3, avatar: '', images: [] },
        { id: 2, author: '智能伙伴小智', content: '分享一个有趣的想法...', time: '5小时前', likes: 8, comments: 1, avatar: '', images: [] }
    ]));

    const showMomentComposer = ref(false);
    const newMomentContent = ref('');
    const currentChatId = ref(null);
    const chatMessages = reactive({});
    const newMessage = ref('');
    const showGroupCreate = ref(false);
    const selectedChatsForGroup = ref([]);
    const newGroupName = ref('');
    
    // 角色详情弹窗
    const showCharacterSheet = ref(false);
    const currentCharacterForSheet = ref(null);

    // 人设管理
    const showPersonaManager = ref(false);
    const personas = reactive(Storage.load('store_personas', []));
    const newPersona = reactive({ name: '', personality: '' });

    // 个人主页视图
    const profileView = ref('main');

    // 收藏
    const collectedMessages = reactive(Storage.load('store_collected_messages', []));

    // 新增：角色创建
    const showCharacterCreator = ref(false);
    const newCharacter = reactive({
        name: '',
        description: '',
        first_mes: '',
        alternate_greetings: [],
        world_book: null
    });
    const newGreeting = ref('');

    // 新增：世界书选择
    const selectedWorldBookEntry = ref(null);
    const worldBookEntries = reactive(Storage.load('store_worldbook_entries', [
        { id: 'wb1', name: '魔法体系设定', content: { magic_types: ['元素', '死灵'], source: '魔网' } },
        { id: 'wb2', name: '艾泽拉斯地理', content: { continents: ['卡利姆多', '东部王国'], capital: '暴风城' } },
        { id: 'wb3', name: '龙族简史', content: { aspects: ['红龙', '蓝龙', '绿龙'], leader: '阿莱克斯塔萨' } }
    ]));
    
    // 新增：创建流程状态
    const showAddOptionsModal = ref(false);
    const isWorldBookSelectionMode = ref(false);
    const previousApp = ref(null);
    
    // 聊天设置相关
    const showChatSettings = ref(false);
    const chatSettingsTab = ref('character');
    const fileChatBg = ref(null);
    const currentChatSettings = reactive({
        nickname: '',
        personality: '',
        worldBook: '',
        userAvatar: '',
        userName: '',
        userPersonality: '',
        userPreset: '',
        maxMemory: 50,
        bilingualMode: false,
        translationStyle: 'inline',
        enableCustomReplyCount: false,
        customReplyCount: 1,
        statusBar: false,
        enableIdleDetection: false,
        idleTime: 120,
        chatBg: '',
        userBubbleColor: '#000000',
        aiBubbleColor: '#f0f0f0',
        userTextColor: '#ffffff',
        aiTextColor: '#333333',
        characterAvatar: ''
    });
    
    // 消息气泡相关
    const showBubbleMenu = ref(false);
    const bubbleMenuPos = reactive({ x: 0, y: 0 });
    const selectedMessage = ref(null);
    const selectedMessageIndex = ref(null);
    const longPressTimer = ref(null);
    const messageInput = ref(null);
    const chatMessagesContainer = ref(null);
    
    // 输入扩展相关
    const showInputExtMenu = ref(false);
    const showEmojiPicker = ref(false);
    const commonEmojis = ['😊', '😂', '❤️', '👍', '🙏', '😭', '😘', '💕', '🎉', '🔥', '✨', '💖', '😍', '🤔', '😅', '🥰', '👏', '🌹'];

    const fileCharacterCard = ref(null);
    const fileCharacterAvatar = ref(null);

    // 方法
    const handleBubbleClick = (msg, idx) => {
        if (showBubbleMenu.value) {
            showBubbleMenu.value = false;
        }
    };

    const handleBubbleTouchStart = (msg, idx, event) => {
        selectedMessage.value = msg;
        selectedMessageIndex.value = idx;
        
        longPressTimer.value = setTimeout(() => {
            const touch = event.touches[0];
            showMessageMenu(msg, idx, { clientX: touch.clientX, clientY: touch.clientY });
        }, 500);
    };

    const handleBubbleTouchEnd = () => {
        if (longPressTimer.value) {
            clearTimeout(longPressTimer.value);
            longPressTimer.value = null;
        }
    };

    const showMessageMenu = (msg, idx, event) => {
        selectedMessage.value = msg;
        selectedMessageIndex.value = idx;
        
        const x = event.clientX;
        const y = event.clientY;
        
        const menuWidth = 140;
        const menuHeight = 120;
        
        bubbleMenuPos.x = Math.min(x, window.innerWidth - menuWidth - 10);
        bubbleMenuPos.y = Math.min(y, window.innerHeight - menuHeight - 10);
        
        showBubbleMenu.value = true;
        
        setTimeout(() => {
            document.addEventListener('click', closeBubbleMenu, { once: true });
        }, 100);
    };

    const closeBubbleMenu = () => {
        showBubbleMenu.value = false;
    };

    const copyMessage = () => {
        if (selectedMessage.value) {
            navigator.clipboard.writeText(selectedMessage.value.content).then(() => {
                alert('已复制到剪贴板');
            }).catch(() => {
                const textArea = document.createElement('textarea');
                textArea.value = selectedMessage.value.content;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('已复制到剪贴板');
            });
        }
        showBubbleMenu.value = false;
    };

    const collectCurrentMessage = () => {
        if (selectedMessage.value) {
            collectMessage(selectedMessage.value);
        }
        showBubbleMenu.value = false;
    };

    const deleteMessage = () => {
        if (selectedMessage.value && selectedMessageIndex.value !== null && currentChatId.value) {
            if (confirm('确定要删除这条消息吗？')) {
                chatMessages[currentChatId.value].splice(selectedMessageIndex.value, 1);
            }
        }
        showBubbleMenu.value = false;
    };

    const handleEnterSend = (event) => {
        if (!event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    };

    const insertEmoji = (emoji) => {
        newMessage.value += emoji;
        showEmojiPicker.value = false;
        if (messageInput.value) {
            messageInput.value.focus();
        }
    };

    const handleExtAction = (action) => {
        showInputExtMenu.value = false;
        
        if (action === 'image') {
            alert('图片功能开发中...');
        } else if (action === 'file') {
            alert('文件功能开发中...');
        } else if (action === 'voice') {
            alert('语音功能开发中...');
        }
    };

    const handleChatScroll = (event) => {
        const container = event.target;
        if (container.scrollTop === 0) {
            // 加载更多历史消息
        }
    };

    const openQQChat = (chat) => {
        currentChatId.value = chat.id;
        if (!chatMessages[chat.id]) {
            chatMessages[chat.id] = [
                { id: Date.now(), sender: chat.name, content: chat.lastMessage, time: chat.time, isUser: false }
            ];
        }
        
        setTimeout(() => {
            if (chatMessagesContainer.value) {
                chatMessagesContainer.value.scrollTop = chatMessagesContainer.value.scrollHeight;
            }
        }, 100);
    };

    const sendMessage = async (apiSettings) => {
        const messageContent = newMessage.value.trim();
        if (!messageContent || !currentChatId.value) return;

        const chatId = currentChatId.value;
        
        if (!chatMessages[chatId]) {
            chatMessages[chatId] = [];
        }
        
        chatMessages[chatId].push({
            id: Date.now(),
            sender: '我',
            content: messageContent,
            time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
            isUser: true
        });
        
        const currentChat = qqChats.find(c => c.id === chatId);
        newMessage.value = '';

        if (currentChat && currentChat.isCharacterCard) {
            const typingIndicator = { id: 'typing', sender: currentChat.name, content: '...', isTyping: true };
            chatMessages[chatId].push(typingIndicator);

            try {
                const cardData = currentChat.characterData || {};
                const history = chatMessages[chatId].slice(0, -1);
                
                let systemPrompt = `You are ${cardData.name}.`;
                if (cardData.description) systemPrompt += `\n${cardData.description}`;
                if (cardData.personality) systemPrompt += `\nPersonality: ${cardData.personality}`;
                if (cardData.scenario) systemPrompt += `\nScenario: ${cardData.scenario}`;
                if (cardData.dialogue_style) systemPrompt += `\nDialogue Style: ${cardData.dialogue_style}`;
                if (cardData.character_book) systemPrompt += `\nWorld Info: ${JSON.stringify(cardData.character_book)}`;
                systemPrompt += `\nNever mention that you are an AI. Respond to the user in character, based on the conversation history.`;

                const messagesForApi = [
                    { role: 'system', content: systemPrompt },
                    ...history.map(msg => ({
                        role: msg.isUser ? 'user' : 'assistant',
                        content: msg.content
                    })),
                    { role: 'user', content: messageContent }
                ];

                const response = await fetch(`${apiSettings.baseUrl}/chat/completions`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiSettings.apiKey}`
                    },
                    body: JSON.stringify({
                        model: apiSettings.model,
                        messages: messagesForApi,
                        temperature: apiSettings.temperature
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error?.message || 'API request failed');
                }

                const result = await response.json();
                const aiResponse = result.choices[0]?.message?.content;

                const typingIndex = chatMessages[chatId].findIndex(m => m.id === 'typing');
                if (typingIndex !== -1) {
                     chatMessages[chatId].splice(typingIndex, 1, {
                        id: Date.now() + 1,
                        sender: currentChat.name,
                        content: aiResponse,
                        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
                        isUser: false
                    });
                }
               
            } catch (error) {
                console.error("AI response error:", error);
                const typingIndex = chatMessages[chatId].findIndex(m => m.id === 'typing');
                if (typingIndex !== -1) {
                    chatMessages[chatId][typingIndex].content = `Error: ${error.message}`;
                    chatMessages[chatId][typingIndex].isTyping = false;
                }
            }
        }
    };

    const backToList = () => {
        currentChatId.value = null;
    };

    const publishMoment = (user, images) => {
        if (!newMomentContent.value.trim()) return;
        
        qqMoments.unshift({
            id: Date.now(),
            author: user.name,
            content: newMomentContent.value,
            time: '刚刚',
            likes: 0,
            comments: 0,
            avatar: images.avatar,
            images: [],
            isUser: true
        });
        
        newMomentContent.value = '';
        showMomentComposer.value = false;
    };

    const collectMessage = (message) => {
        if (!message || !message.content || !message.id) return;

        if (collectedMessages.some(m => m.id === message.id)) {
            alert('这条消息已经收藏过了哦~');
            return;
        }

        const chat = qqChats.find(c => c.id === currentChatId.value);
        const collectedMsg = {
            ...message,
            chatName: chat?.name || '未知对话',
            collectedAt: new Date().toLocaleString()
        };
        collectedMessages.unshift(collectedMsg);
        alert('收藏成功！');
    };

    const editMoment = (momentId) => {
        const moment = qqMoments.find(m => m.id === momentId);
        if (!moment) return;
        const newContent = prompt('编辑朋友圈内容:', moment.content);
        if (newContent !== null) {
            moment.content = newContent;
        }
    };

    const deleteMoment = (momentId) => {
        if (confirm('确定要删除这条朋友圈吗？')) {
            const index = qqMoments.findIndex(m => m.id === momentId);
            if (index > -1) {
                qqMoments.splice(index, 1);
            }
        }
    };

    const clearChatHistory = () => {
        if (currentChatId.value && confirm('确定要清空当前聊天的所有记录吗？此操作不可恢复！')) {
            chatMessages[currentChatId.value] = [];
            alert('聊天记录已清空');
        }
    };

    const saveChatSettings = () => {
        const chat = qqChats.find(c => c.id === currentChatId.value);
        if (chat) {
            chat.settings = { ...currentChatSettings };
            alert('设置已保存');
        }
    };

    const importCharacterCard = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                let rawData;
                if (file.name.endsWith('.json')) {
                    rawData = JSON.parse(evt.target.result);
                } else if (file.name.endsWith('.png')) {
                    const base64 = evt.target.result.split(',')[1];
                    const decoded = atob(base64);
                    const match = decoded.match(/chara\x00([A-Za-z0-9+/=]+)/);
                    if (match && match[1]) {
                         const charaData = atob(match[1]);
                         rawData = JSON.parse(charaData);
                    } else {
                        const simpleMatch = decoded.match(/tEXtchara\x00(.+)/);
                        if (simpleMatch) {
                            rawData = JSON.parse(decodeURIComponent(escape(simpleMatch[1])));
                        }
                    }
                }

                if (rawData) {
                    const cardData = rawData.data || rawData;

                    const newChat = {
                        id: Date.now(),
                        name: cardData.name || '未命名角色',
                        lastMessage: cardData.first_mes || '你好！',
                        time: '刚刚',
                        avatar: cardData.avatar || '',
                        isCharacterCard: true,
                        characterData: cardData
                    };
                    qqChats.unshift(newChat);
                    alert(`角色卡 "${newChat.name}" 导入成功！`);
                } else {
                     alert('无法从文件中解析角色数据。');
                }
            } catch (error) {
                console.error("角色卡解析失败:", error);
                alert('角色卡解析失败，请检查文件格式或内容。');
            }
        };

        if (file.name.endsWith('.png')) {
            reader.readAsDataURL(file);
        } else {
            reader.readAsText(file);
        }
    };

    const createGroupChat = () => {
        if (!newGroupName.value.trim()) {
            alert('请输入群聊名称');
            return;
        }
        if (selectedChatsForGroup.value.length < 2) {
            alert('请至少选择2个成员');
            return;
        }
        
        const members = selectedChatsForGroup.value.map(id => 
            qqChats.find(c => c.id === id)?.name
        ).filter(Boolean);
        
        const newGroup = {
            id: Date.now(),
            name: newGroupName.value,
            lastMessage: '群聊已创建',
            time: '刚刚',
            avatar: '',
            isGroup: true,
            members: selectedChatsForGroup.value
        };
        
        qqChats.push(newGroup);
        showGroupCreate.value = false;
        selectedChatsForGroup.value = [];
        newGroupName.value = '';
        alert('群聊创建成功！');
    };

    const savePersona = () => {
        if (!newPersona.name.trim() || newPersona.name.length < 2 || newPersona.name.length > 10) {
            alert('角色姓名需要2-10个字符');
            return;
        }
        if (!newPersona.personality.trim()) {
            alert('请输入角色性格描述');
            return;
        }
        
        const persona = {
            id: Date.now(),
            name: newPersona.name,
            personality: newPersona.personality,
            createdAt: new Date().toISOString()
        };
        
        personas.push(persona);
        
        const newChat = {
            id: persona.id,
            name: persona.name,
            lastMessage: '你好，我是' + persona.name,
            time: '刚刚',
            avatar: '',
            personality: persona.personality,
            isPersona: true
        };
        qqChats.push(newChat);
        
        newPersona.name = '';
        newPersona.personality = '';
        alert('人设创建成功！');
    };

    const deletePersona = (id) => {
        if (confirm('确定要删除这个人设吗？')) {
            const index = personas.findIndex(p => p.id === id);
            if (index > -1) personas.splice(index, 1);
            const chatIndex = qqChats.findIndex(c => c.id === id);
            if (chatIndex > -1) qqChats.splice(chatIndex, 1);
        }
    };

    const openCharacterCreator = () => {
        showAddOptionsModal.value = false;
        showCharacterCreator.value = true;
    };

    const createCharacter = () => {
        if (!newCharacter.name.trim()) {
            alert('请输入角色姓名');
            return;
        }
        if (!newCharacter.description.trim()) {
            alert('请输入角色人设');
            return;
        }
        if (!newCharacter.first_mes.trim()) {
            alert('请输入开场白');
            return;
        }

        const newChat = {
            id: Date.now(),
            name: newCharacter.name,
            lastMessage: newCharacter.first_mes,
            time: '刚刚',
            avatar: '',
            isCharacterCard: true,
            characterData: {
                name: newCharacter.name,
                description: newCharacter.description,
                first_mes: newCharacter.first_mes,
                character_book: newCharacter.world_book
            }
        };

        qqChats.unshift(newChat);
        showCharacterCreator.value = false;
        Object.assign(newCharacter, { name: '', description: '', first_mes: '', world_book: null });
        selectedWorldBookEntry.value = null;
        alert(`角色 "${newChat.name}" 创建成功！`);
    };

    const openWorldBookSelector = (openAppCallback) => {
        isWorldBookSelectionMode.value = true;
        previousApp.value = 'qq';
        openAppCallback('worldbook', '选择世界书');
    };

    const handleWorldBookEntryClick = (entry, closeAppCallback) => {
        if (isWorldBookSelectionMode.value) {
            selectedWorldBookEntry.value = entry;
            newCharacter.world_book = entry.content;
            isWorldBookSelectionMode.value = false;
            closeAppCallback();
        }
    };

    const openCharacterSheet = (chatId) => {
        const character = qqChats.find(c => c.id === chatId);
        if (character) {
            currentCharacterForSheet.value = character;
            showCharacterSheet.value = true;
        }
    };

    const handleFabAction = (action) => {
        showQQFabMenu.value = false;
        
        if (action === 'import') {
            fileCharacterCard.value.click();
        } else if (action === 'create') {
            showCharacterCreator.value = true;
        } else if (action === 'group') {
            showGroupCreate.value = true;
        }
    };

    const handleFileChange = (e, type, images, qqChats, currentChatId) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            if (type === 'characterAvatar') {
                currentChatSettings.characterAvatar = evt.target.result;
                const chat = qqChats.find(c => c.id === currentChatId.value);
                if (chat) {
                    chat.avatar = evt.target.result;
                }
            }
        };
        reader.readAsDataURL(file);
    };

    // 监听数据变化
    watch(qqChats, (newVal) => Storage.save('store_qq_chats', newVal), { deep: true });
    watch(qqMoments, (newVal) => Storage.save('store_qq_moments', newVal), { deep: true });
    watch(personas, (newVal) => Storage.save('store_personas', newVal), { deep: true });
    watch(worldBookEntries, (newVal) => Storage.save('store_worldbook_entries', newVal), { deep: true });
    watch(collectedMessages, (newVal) => Storage.save('store_collected_messages', newVal), { deep: true });

    return {
        // 状态
        qqTab,
        qqChats,
        qqMoments,
        showMomentComposer,
        newMomentContent,
        currentChatId,
        chatMessages,
        newMessage,
        showGroupCreate,
        selectedChatsForGroup,
        newGroupName,
        showPersonaManager,
        personas,
        newPersona,
        profileView,
        collectedMessages,
        showCharacterSheet,
        currentCharacterForSheet,
        showCharacterCreator,
        newCharacter,
        worldBookEntries,
        selectedWorldBookEntry,
        showAddOptionsModal,
        isWorldBookSelectionMode,
        showQQFabMenu,
        showBubbleMenu,
        bubbleMenuPos,
        selectedMessage,
        showInputExtMenu,
        showEmojiPicker,
        commonEmojis,
        messageInput,
        chatMessagesContainer,
        showChatSettings,
        chatSettingsTab,
        currentChatSettings,
        fileCharacterCard,
        fileCharacterAvatar,
        fileChatBg,
        
        // 方法
        openQQChat,
        sendMessage,
        backToList,
        publishMoment,
        importCharacterCard,
        createGroupChat,
        savePersona,
        deletePersona,
        openCharacterSheet,
        editMoment,
        deleteMoment,
        openCharacterCreator,
        createCharacter,
        openWorldBookSelector,
        handleWorldBookEntryClick,
        collectMessage,
        handleFabAction,
        handleBubbleClick,
        handleBubbleTouchStart,
        handleBubbleTouchEnd,
        copyMessage,
        collectCurrentMessage,
        deleteMessage,
        handleEnterSend,
        insertEmoji,
        handleExtAction,
        handleChatScroll,
        clearChatHistory,
        saveChatSettings,
        handleFileChange
    };
}
