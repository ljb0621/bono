// 主题设置模块
import Storage from './storage.js';

export function createThemeModule() {
    const { ref, reactive, computed, watch } = Vue;

    const defaultThemeSettings = {
        wallpaperUrl: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?q=80&w=2070',
        showStatusBar: true,
        fontUrl: '',
        fontSize: 14,
        fontColor: '#FFFFFF',
        globalCss: '',
        icon: {
            bgColor: '#FBC02D',
            size: 54,
            radius: 20
        }
    };

    const safeMerge = (target, source) => {
        for (const key in target) {
            if (source && source[key] !== undefined) {
                const targetVal = target[key];
                const sourceVal = source[key];
                if (targetVal !== null && typeof targetVal === 'object' && !Array.isArray(targetVal) &&
                    sourceVal !== null && typeof sourceVal === 'object' && !Array.isArray(sourceVal)) {
                    safeMerge(targetVal, sourceVal);
                } else {
                    target[key] = sourceVal;
                }
            }
        }
    };

    const loadedThemeSettings = Storage.load('store_theme_settings', {});
    const mergedSettings = JSON.parse(JSON.stringify(defaultThemeSettings));
    safeMerge(mergedSettings, loadedThemeSettings);
    const themeSettings = reactive(mergedSettings);

    const themePresets = reactive(Storage.load('store_theme_presets', {
        '默认主题': { ...themeSettings }
    }));
    const newThemePresetName = ref('');
    const selectedThemePreset = ref('');

    const applyTheme = () => {
        const fontStyleEl = document.getElementById('theme-font-style');
        fontStyleEl.innerHTML = themeSettings.fontUrl ? `
            @import url('${themeSettings.fontUrl}');
            body, * { font-family: inherit !important; }
        ` : '';
        
        const globalStyleEl = document.getElementById('theme-global-style');
        globalStyleEl.innerHTML = `
            body { background-image: url(${themeSettings.wallpaperUrl}); background-size: cover; background-position: center; font-size: ${themeSettings.fontSize}px; color: ${themeSettings.fontColor}; }
            .os-container { background-image: url(${themeSettings.wallpaperUrl}); font-size: ${themeSettings.fontSize}px; color: ${themeSettings.fontColor}; }
            ${themeSettings.globalCss}
        `;
    };

    const saveThemePreset = () => {
        if (!newThemePresetName.value) return alert('请输入主题预设名称');
        themePresets[newThemePresetName.value] = structuredClone(themeSettings);
        selectedThemePreset.value = newThemePresetName.value;
        newThemePresetName.value = '';
        alert('主题预设已保存');
    };

    const loadThemePreset = () => {
        if (selectedThemePreset.value && themePresets[selectedThemePreset.value]) {
            const presetData = structuredClone(themePresets[selectedThemePreset.value]);
            safeMerge(themeSettings, presetData);
        }
    };

    const deleteThemePreset = () => {
        if (selectedThemePreset.value && confirm(`确定要删除主题预设 "${selectedThemePreset.value}" 吗？`)) {
            delete themePresets[selectedThemePreset.value];
            selectedThemePreset.value = '';
        }
    };

    const saveAllSettings = (user, images, memos) => {
        Storage.save('store_theme_settings', themeSettings);
        Storage.save('store_images', images);
        Storage.save('store_user', user);
        Storage.save('store_memos', memos);
        applyTheme();
        alert('所有设置已保存');
    };

    const exportTheme = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(themeSettings, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "theme-config.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const importTheme = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const imported = JSON.parse(evt.target.result);
                safeMerge(themeSettings, imported);
                alert('主题导入成功');
            } catch (error) {
                alert('导入失败,请检查文件格式。');
            }
        };
        reader.readAsText(file);
    };

    const containerStyle = computed(() => ({
        backgroundImage: `url(${themeSettings.wallpaperUrl})`,
        fontSize: `${themeSettings.fontSize}px`,
        color: themeSettings.fontColor
    }));

    const iconStyle = computed(() => ({
        backgroundColor: themeSettings.icon.bgColor,
        width: `${themeSettings.icon.size}px`,
        height: `${themeSettings.icon.size}px`,
        borderRadius: `${themeSettings.icon.radius}px`,
    }));

    // 监听数据变化
    watch(themeSettings, (newVal) => {
        Storage.save('store_theme_settings', newVal);
        applyTheme();
    }, { deep: true });
    watch(themePresets, (newVal) => Storage.save('store_theme_presets', newVal), { deep: true });

    return {
        themeSettings,
        themePresets,
        newThemePresetName,
        selectedThemePreset,
        saveThemePreset,
        loadThemePreset,
        deleteThemePreset,
        saveAllSettings,
        exportTheme,
        importTheme,
        containerStyle,
        iconStyle,
        applyTheme
    };
}
