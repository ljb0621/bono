// API 设置模块
import Storage from './storage.js';

export function createAPIModule() {
    const { ref, reactive, watch } = Vue;

    const apiSettings = reactive(Storage.load('store_api_settings', {
        baseUrl: 'https://api.openai.com/v1',
        apiKey: '',
        model: 'gpt-3.5-turbo',
        temperature: 0.7
    }));

    const models = ref([]);
    const presets = reactive(Storage.load('store_api_presets', {
        '默认': { ...apiSettings }
    }));
    const newPresetName = ref('');
    const selectedPreset = ref('');

    const fetchModels = async () => {
        if(!apiSettings.apiKey) {
            alert('请先填写 API Key');
            return;
        }
        try {
            const response = await fetch(`${apiSettings.baseUrl}/models`, {
                headers: { 'Authorization': `Bearer ${apiSettings.apiKey}` }
            });
            if(!response.ok) throw new Error('模型列表拉取失败');
            
            const data = await response.json();
            models.value = data.data.map(m => ({ id: m.id, name: m.id })).sort((a, b) => a.name.localeCompare(b.name));
            alert('模型列表已更新');
        } catch (error) {
            alert(error.message);
        }
    };

    const savePreset = () => {
        if(!newPresetName.value) {
            alert('请输入预设名称');
            return;
        }
        presets[newPresetName.value] = { ...apiSettings };
        selectedPreset.value = newPresetName.value;
        newPresetName.value = '';
        alert('预设已保存');
    };

    const loadPreset = () => {
        if(selectedPreset.value && presets[selectedPreset.value]) {
            Object.assign(apiSettings, presets[selectedPreset.value]);
        }
    };

    const deletePreset = () => {
        if(selectedPreset.value && confirm(`确定要删除预设 "${selectedPreset.value}" 吗？`)) {
            delete presets[selectedPreset.value];
            selectedPreset.value = '';
        }
    };

    // 监听数据变化
    watch(apiSettings, (newVal) => Storage.save('store_api_settings', newVal));
    watch(presets, (newVal) => Storage.save('store_api_presets', newVal));

    return {
        apiSettings,
        models,
        presets,
        newPresetName,
        selectedPreset,
        fetchModels,
        savePreset,
        loadPreset,
        deletePreset
    };
}
