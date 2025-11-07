document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const currentLevelInput = document.querySelector('.level-item:first-child .level-input');
    const desiredLevelInput = document.querySelector('.level-item:last-child .level-input');
    const currentLevelValue = document.querySelector('.level-item:first-child .level-value');
    const desiredLevelValue = document.querySelector('.level-item:last-child .level-value');
    const currentDialLabel = document.querySelector('.level-item:first-child .dial-label');
    const desiredDialLabel = document.querySelector('.level-item:last-child .dial-label');
    const sliderProgress = document.querySelector('.slider-progress');
    const endHandle = document.querySelector('.end-handle');
    const startHandle = document.querySelector('.start-handle');
    const levelMarkers = document.querySelectorAll('.level-markers span');
    // 获取价格栏元素
    const currentPriceElement = document.querySelector('.current-price');
    // 获取所有附加选项的复选框
    const addonCheckboxes = document.querySelectorAll('.addon-checkbox');
    // 获取profession单选按钮
    const professionRadios = document.querySelectorAll('.profession-radio');
    // stream选项已禁用，不再使用
    // const streamSwitch = document.querySelector('.stream-option input[type="checkbox"]');
    // 价格详情相关元素已移除
    
    // 定义变量用于跟踪选中的挑战选项
    let selectedChallenges = [];
    
    // 限制职业复选框最多选择两个
    function initProfessionCheckboxLimit() {
        const checkboxes = document.querySelectorAll('.profession-checkbox');
        
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const checkedBoxes = document.querySelectorAll('.profession-checkbox:checked');
                
                // 如果已选择了两个，禁用未选中的复选框
                if (checkedBoxes.length >= 2) {
                    checkboxes.forEach(cb => {
                        if (!cb.checked) {
                            cb.disabled = true;
                        }
                    });
                } else {
                    // 启用所有复选框
                    checkboxes.forEach(cb => {
                        cb.disabled = false;
                    });
                }
            });
        });
    }
    
    // 基于魔兽世界升级经验公式计算价格的函数
    function calculateBasePrice(currentLevel, desiredLevel) {
        // 定义1-60级的总价格
        const totalPrice = 299;
        // 定义1-2级的价格
        const level1to2Price = 0.99;
        
        // 特殊情况：如果是1-60级范围，直接返回总价
        if (currentLevel === 1 && desiredLevel === 60) {
            return totalPrice;
        }
        
        // 特殊情况：如果是1-2级范围，直接返回指定价格
        if (currentLevel === 1 && desiredLevel === 2) {
            return level1to2Price;
        }

        // 计算每一级升级所需的经验值
        function calculateLevelXP() {
            const xpArray = [];
            let currentXP = 0; // 初始化为0，1->2级将设置为特殊值
            
            for (let level = 1; level <= 60; level++) {
                if (level === 1) {
                    // 1->2级将单独处理，这里设为1作为基础
                    xpArray[level] = 1;
                } else {
                    // 使用公式: E(n) = E(n-1) × (1.1 + (10/n) × 0.02)
                    const growthFactor = 1.1 + (10 / level) * 0.02;
                    
                    if (level === 2) {
                        // 为了让1-2级价格为0.99，我们需要特殊处理
                        // 其他等级的经验值相对于1-2级的比例
                        currentXP = 1;
                    } else {
                        currentXP = currentXP * growthFactor;
                    }
                    
                    // 四舍五入到整数
                    currentXP = Math.round(currentXP);
                    xpArray[level] = currentXP;
                }
            }
            return xpArray;
        }

        // 获取每级所需经验值数组
        const levelXP = calculateLevelXP();
        
        // 计算总经验值（不包括1-2级）
        let totalXPWithoutLevel1to2 = 0;
        for (let i = 2; i <= 60; i++) {
            totalXPWithoutLevel1to2 += levelXP[i];
        }
        
        // 计算剩余价格（总价格减去1-2级价格）
        const remainingPrice = totalPrice - level1to2Price;
        
        // 计算指定等级范围的经验值总和
        let rangeXP = 0;
        let hasLevel1to2 = false;
        
        for (let i = currentLevel; i < desiredLevel; i++) {
            if (i === 1) {
                hasLevel1to2 = true;
            } else {
                rangeXP += levelXP[i];
            }
        }
        
        // 计算价格
        let calculatedPrice = 0;
        
        if (hasLevel1to2) {
            // 如果包含1-2级，加上固定价格
            calculatedPrice = level1to2Price;
            
            // 再加上其他等级的价格
            if (desiredLevel > 2) {
                calculatedPrice += (rangeXP / totalXPWithoutLevel1to2) * remainingPrice;
            }
        } else {
            // 不包含1-2级，直接按比例计算
            calculatedPrice = (rangeXP / totalXPWithoutLevel1to2) * remainingPrice;
        }
        
        // 返回计算结果，保留两位小数
        return Math.max(0, Math.round(calculatedPrice * 100) / 100); // 确保价格不为负并保留两位小数
    }
    
    // 计算附加选项价格的函数
    function calculateAddonPrices() {
        let addonTotal = 0;
        
        // 获取当前的基础价格（需要从DOM中获取当前等级和目标等级）
        const currentLevel = parseInt(currentLevelInput.value);
        const desiredLevel = parseInt(desiredLevelInput.value);
        const basePrice = calculateBasePrice(currentLevel, desiredLevel);
        
        // 定义Leveling Challenge选项的ID列表
        const levelingChallengeIds = [
            'traveling-craftmaster',
            'slow-and-steady',
            'exhaustion',
            'vagrant-endeavor'
        ];
        
        // 遍历所有附加选项复选框
        addonCheckboxes.forEach(checkbox => {
            if (checkbox.checked) {
                // 检查是否是Leveling Challenge选项
                if (levelingChallengeIds.includes(checkbox.id)) {
                    // Leveling Challenge选项：基础价格的180%
                    const challengePrice = basePrice * 1.8;
                    addonTotal += challengePrice;
                } else {
                    // 其他附加选项：使用原有的价格逻辑
                    const priceElement = checkbox.nextElementSibling.nextElementSibling;
                    if (priceElement && priceElement.classList.contains('addon-price')) {
                        // 提取价格数值
                        const priceText = priceElement.textContent;
                        const priceValue = parseFloat(priceText.replace(/[^0-9.]/g, ''));
                        if (!isNaN(priceValue)) {
                            addonTotal += priceValue;
                        }
                    }
                }
            }
        });
        
        // stream选项已禁用，不再计算其价格
        
        // 添加所有profession选项的价格（如果已选择）
        const selectedProfessions = document.querySelectorAll('.profession-checkbox:checked');
        selectedProfessions.forEach(profession => {
            // 获取价格元素
            const priceElement = profession.nextElementSibling.nextElementSibling;
            if (priceElement && priceElement.classList.contains('addon-price')) {
                // 提取价格数值
                const priceText = priceElement.textContent;
                const priceValue = parseFloat(priceText.replace(/[^0-9.]/g, ''));
                if (!isNaN(priceValue)) {
                    addonTotal += priceValue;
                }
            }
        });
        
        return addonTotal;
    }
    
    // 计算总价的函数
    function calculateTotalPrice(currentLevel, desiredLevel) {
        const basePrice = calculateBasePrice(currentLevel, desiredLevel);
        
        // 定义Leveling Challenge选项的ID列表
        const levelingChallengeIds = [
            'traveling-craftmaster',
            'slow-and-steady',
            'exhaustion',
            'vagrant-endeavor'
        ];
        
        // 计算选中的挑战模式选项数量
        let selectedChallengeCount = 0;
        let nonChallengeAddonPrice = 0;
        
        // 遍历所有附加选项复选框
        addonCheckboxes.forEach(checkbox => {
            if (checkbox.checked) {
                // 检查是否是Leveling Challenge选项
                if (levelingChallengeIds.includes(checkbox.id)) {
                    selectedChallengeCount++;
                } else {
                    // 其他附加选项：使用原有的价格逻辑
                    const priceElement = checkbox.nextElementSibling.nextElementSibling;
                    if (priceElement && priceElement.classList.contains('addon-price')) {
                        // 提取价格数值
                        const priceText = priceElement.textContent;
                        const priceValue = parseFloat(priceText.replace(/[^0-9.]/g, ''));
                        if (!isNaN(priceValue)) {
                            nonChallengeAddonPrice += priceValue;
                        }
                    }
                }
            }
        });
        
        // stream选项已禁用，不再计算其价格
        
        // 添加所有profession选项的价格（如果已选择）
        const selectedProfessions = document.querySelectorAll('.profession-checkbox:checked');
        selectedProfessions.forEach(profession => {
            // 获取价格元素
            const priceElement = profession.nextElementSibling.nextElementSibling;
            if (priceElement && priceElement.classList.contains('addon-price')) {
                // 提取价格数值
                const priceText = priceElement.textContent;
                const priceValue = parseFloat(priceText.replace(/[^0-9.]/g, ''));
                if (!isNaN(priceValue)) {
                    nonChallengeAddonPrice += priceValue;
                }
            }
        });
        
        // 计算挑战模式叠加后的价格：基础价格 × (1.8的选中数量次方)
        let challengeMultiplier = Math.pow(1.8, selectedChallengeCount);
        let totalPrice = (basePrice * challengeMultiplier) + nonChallengeAddonPrice;
        
        // 保留两位小数并格式化
        return totalPrice.toFixed(2);
    }
    
    // 价格详情相关功能已完全移除

// 价格信息图标和模态框功能
const priceInfoIcon = document.querySelector('.price-info-icon');
const priceInfoModal = document.querySelector('.price-info-modal');
const modalClose = document.querySelector('.modal-close');
const priceInclusions = document.getElementById('price-inclusions');

// 初始化价格包含内容
function initializePriceInclusions() {
    // 获取当前选择的所有配置项
    
    // 1. 等级范围
    const levelInputs = document.querySelectorAll('.level-input');
    const startLevel = levelInputs.length > 0 ? levelInputs[0].value : '1';
    const endLevel = levelInputs.length > 1 ? levelInputs[1].value : '27';
    const levelRange = parseInt(endLevel) - parseInt(startLevel) + 1;
    
    // 2. 基本信息
    const optionSelects = document.querySelectorAll('.option-select');
    const characterClass = optionSelects.length > 0 ? optionSelects[0].options[optionSelects[0].selectedIndex].text : 'Warrior';
    const faction = optionSelects.length > 1 ? optionSelects[1].options[optionSelects[1].selectedIndex].text : 'Alliance';
    const realm = optionSelects.length > 2 ? optionSelects[2].options[optionSelects[2].selectedIndex].text : 'Ambershire (RP)';
    
    // 3. 挑战模式选项
    // 获取原始挑战模式选项
    const challengeModes = document.querySelectorAll('.addon-section.challenges-section .addon-checkbox:checked');
    let selectedChallengeModes = Array.from(challengeModes).map(cb => cb.nextElementSibling.textContent.trim());
    
    // 获取Leveling Challenge选项并添加到挑战模式中
    const professionSections = document.querySelectorAll('.addon-section.professions-section');
    professionSections.forEach(section => {
        const h3 = section.querySelector('h3');
        if (h3 && h3.textContent.trim() === 'Leveling Challenge') {
            const challengeCheckboxes = section.querySelectorAll('.addon-checkbox:checked');
            const challengeModesFromLeveling = Array.from(challengeCheckboxes).map(cb => cb.nextElementSibling.textContent.trim());
            selectedChallengeModes = selectedChallengeModes.concat(challengeModesFromLeveling);
        }
    });
    
    // 4. 次要技能 (Secondary Skills)
    const secondarySkills = document.querySelectorAll('.addon-section.secondary-skills-section .addon-checkbox:checked');
    const selectedSecondarySkillsFromSecondary = Array.from(secondarySkills).map(skill => {
        const name = skill.nextElementSibling.textContent.trim();
        const price = skill.nextElementSibling.nextElementSibling.textContent.trim();
        return { name, price };
    });
    
    // 5. 次要技能 (Secondary Skills) - Professions部分
    // 只获取真正的Professions部分，不包括Leveling Challenge部分
    let selectedSecondarySkillsFromProfessions = [];
    professionSections.forEach(section => {
        const h3 = section.querySelector('h3');
        if (h3 && h3.textContent.trim() === 'Professions (Maximum 2)') {
            const professionCheckboxes = section.querySelectorAll('.profession-checkbox:checked');
            const professions = Array.from(professionCheckboxes).map(cb => {
                const name = cb.nextElementSibling.textContent.trim();
                const price = cb.nextElementSibling.nextElementSibling.textContent.trim();
                return { name, price };
            });
            selectedSecondarySkillsFromProfessions = selectedSecondarySkillsFromProfessions.concat(professions);
        }
    });
    
    // 合并次要技能
    const selectedSecondarySkills = [...selectedSecondarySkillsFromSecondary, ...selectedSecondarySkillsFromProfessions];
    
    // 6. 副本钥匙 (ATTUNEMENTS)
    const attunements = document.querySelectorAll('.addon-section.attunements-section .addon-checkbox:checked');
    const selectedAttunements = Array.from(attunements).map(cb => {
        const name = cb.nextElementSibling.textContent.trim();
        const price = cb.nextElementSibling.nextElementSibling.textContent.trim();
        return { name, price };
    });
    
    // 7. Profession options - 已在第5部分处理，此处不再重复
    
    // 获取当前价格
    const currentPriceElement = document.querySelector('.current-price');
    const currentPrice = currentPriceElement ? currentPriceElement.textContent : '$45.00';
    
    // 生成动态价格详情
    let content = `
        <h4>Price Details: ${currentPrice}</h4>
        <h4>Basic Configuration:</h4>
        <ul>
            <li>Level Range: ${startLevel} - ${endLevel} (${levelRange} levels total)</li>
            <li>Class: ${characterClass}</li>
            <li>Faction: ${faction}</li>
            <li>Realm: ${realm}</li>
        </ul>
    `;
    
    // 添加挑战模式信息
    if (selectedChallengeModes.length > 0) {
        content += `
        <h4>Selected Challenge Modes:</h4>
        <ul>
            ${selectedChallengeModes.map(mode => `<li>${mode}</li>`).join('')}
        </ul>
        `;
    }
    
    // 添加次要技能信息
    if (selectedSecondarySkills.length > 0) {
        content += `
        <h4>Selected Secondary Skills:</h4>
        <ul>
            ${selectedSecondarySkills.map(skill => `<li>${skill.name} ${skill.price}</li>`).join('')}
        </ul>
        `;
    }
    
    // 添加副本钥匙信息
    if (selectedAttunements.length > 0) {
        content += `
        <h4>Selected Attunements:</h4>
        <ul>
            ${selectedAttunements.map(attunement => `<li>${attunement.name} ${attunement.price}</li>`).join('')}
        </ul>
        `;
    }
    
    // 添加价格包含内容
    content += `
        <h4>Price Includes:</h4>
        <ul>
            <li>${characterClass} Leveling Service</li>
            <li>Level boost from ${startLevel} to ${endLevel}</li>
            <li>Character on ${faction} faction in ${realm} realm</li>

            ${selectedSecondarySkills.map(skill => `<li>${skill.name} Training</li>`).join('')}
            ${selectedAttunements.map(attunement => `<li>${attunement.name} Key Quest</li>`).join('')}
            <li>Full manual operation, safe and reliable</li>
            <li>Account security guarantee</li>
            <li>Real-time progress updates</li>
        </ul>
        <h4>Estimated Completion Time:</h4>
        <ul>
            <li>Basic level boost: approximately ${Math.ceil(levelRange / 5)} - ${Math.ceil(levelRange / 3)} days</li>
            ${selectedChallengeModes.length > 0 ? `<li>Additional time for challenge modes: approximately ${selectedChallengeModes.length * 2} - ${selectedChallengeModes.length * 3} days</li>` : ''}
            ${selectedSecondarySkills.length > 0 ? `<li>Additional time for secondary skills and profession skills: approximately ${selectedSecondarySkills.length} - ${selectedSecondarySkills.length * 2} days</li>` : ''}
            ${selectedAttunements.length > 0 ? `<li>Additional time for attunements: approximately ${selectedAttunements.length} - ${selectedAttunements.length * 2} days</li>` : ''}
        </ul>
    `;
    
    priceInclusions.innerHTML = content;
}

// 显示价格信息模态框
function showPriceInfoModal() {
    initializePriceInclusions();
    priceInfoModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // 防止背景滚动
}

// 隐藏价格信息模态框
function hidePriceInfoModal() {
    priceInfoModal.classList.remove('active');
    document.body.style.overflow = ''; // 恢复背景滚动
}

// 添加事件监听器
if (priceInfoIcon) {
    priceInfoIcon.addEventListener('click', showPriceInfoModal);
}

if (modalClose) {
    modalClose.addEventListener('click', hidePriceInfoModal);
}

if (priceInfoModal) {
    // 点击模态框背景关闭
    priceInfoModal.addEventListener('click', (event) => {
        if (event.target === priceInfoModal) {
            hidePriceInfoModal();
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && priceInfoModal.classList.contains('active')) {
            hidePriceInfoModal();
        }
    });
}
    
    // 更新UI的函数
    function updateUI() {
        const currentLevel = parseInt(currentLevelInput.value);
        const desiredLevel = parseInt(desiredLevelInput.value);
        
        // 验证输入值
        if (isNaN(currentLevel) || currentLevel < 1) {
            currentLevelInput.value = 1;
        }
        if (isNaN(desiredLevel) || desiredLevel > 60) {
            desiredLevelInput.value = 60;
        }
        
        // 确保起始等级不大于目标等级
        if (currentLevel >= desiredLevel) {
            desiredLevelInput.value = currentLevel + 1;
        }
        
        // 更新显示值
        const updatedCurrentLevel = parseInt(currentLevelInput.value);
        const updatedDesiredLevel = parseInt(desiredLevelInput.value);
        
        currentLevelValue.textContent = updatedCurrentLevel;
        desiredLevelValue.textContent = updatedDesiredLevel;
        currentDialLabel.textContent = updatedCurrentLevel;
        desiredDialLabel.textContent = updatedDesiredLevel;
        
        // 计算并更新价格
        const price = calculateTotalPrice(updatedCurrentLevel, updatedDesiredLevel);
        currentPriceElement.textContent = `$${price}`;
        
        // 价格详情更新调用已移除
        
        // 更新等级标记
        levelMarkers[0].textContent = updatedCurrentLevel;
        levelMarkers[1].textContent = updatedDesiredLevel;
        
        // 计算进度条宽度和滑块位置
        const totalLevels = 60;
        
        // 计算起始滑块位置
        const startPosition = (updatedCurrentLevel / totalLevels) * 100;
        startHandle.style.left = `${startPosition}%`;
        
        // 计算结束滑块位置
        const endPosition = (updatedDesiredLevel / totalLevels) * 100;
        endHandle.style.left = `${endPosition}%`;
        
        // 计算进度条宽度
        const progressPercentage = ((updatedDesiredLevel - updatedCurrentLevel) / totalLevels) * 100;
        sliderProgress.style.width = `${progressPercentage}%`;
        // 设置进度条的起始位置
        sliderProgress.style.left = `${startPosition}%`;
    }
    
    // 添加事件监听器
    currentLevelInput.addEventListener('change', updateUI);
    desiredLevelInput.addEventListener('change', updateUI);
    
    // 付款模态框相关元素
    const paymentModal = document.querySelector('.payment-modal');
    const paymentModalClose = document.querySelector('.payment-modal-close');
    const downloadOrderSummary = document.getElementById('download-order-summary');
    
    // Buy Now按钮点击事件 - 显示底部付款模态框
    const buyNowButton = document.getElementById('buy-now-button');
    if (buyNowButton) {
        buyNowButton.addEventListener('click', function() {
            showPaymentModal();
        });
    }
    
    // 显示付款模态框
    function showPaymentModal() {
        paymentModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // 防止背景滚动
    }
    
    // 隐藏付款模态框
    function hidePaymentModal() {
        paymentModal.classList.remove('active');
        document.body.style.overflow = ''; // 恢复背景滚动
    }
    
    // 添加付款模态框关闭事件
    if (paymentModalClose) {
        paymentModalClose.addEventListener('click', hidePaymentModal);
    }
    
    // 点击付款模态框背景关闭
    if (paymentModal) {
        paymentModal.addEventListener('click', (event) => {
            if (event.target === paymentModal) {
                hidePaymentModal();
            }
        });
        
        // ESC键关闭付款模态框
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && paymentModal.classList.contains('active')) {
                hidePaymentModal();
            }
        });
    }
    
    // 下载订单摘要为.txt文件
    if (downloadOrderSummary) {
        downloadOrderSummary.addEventListener('click', function() {
            // 生成订单摘要文本内容
            const orderSummary = generateOrderSummaryText();
            
            // 创建Blob对象
            const blob = new Blob([orderSummary], { type: 'text/plain' });
            
            // 创建下载链接
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'order_summary.txt';
            
            // 模拟点击下载
            document.body.appendChild(a);
            a.click();
            
            // 清理
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }
    
    // 生成订单摘要文本内容
    function generateOrderSummaryText() {
        // 获取当前选择的所有配置项
        
        // 1. 等级范围
        const levelInputs = document.querySelectorAll('.level-input');
        const startLevel = levelInputs.length > 0 ? levelInputs[0].value : '1';
        const endLevel = levelInputs.length > 1 ? levelInputs[1].value : '27';
        const levelRange = parseInt(endLevel) - parseInt(startLevel) + 1;
        
        // 2. 基本信息
        const optionSelects = document.querySelectorAll('.option-select');
        const characterClass = optionSelects.length > 0 ? optionSelects[0].options[optionSelects[0].selectedIndex].text : 'Warrior';
        const faction = optionSelects.length > 1 ? optionSelects[1].options[optionSelects[1].selectedIndex].text : 'Alliance';
        const realm = optionSelects.length > 2 ? optionSelects[2].options[optionSelects[2].selectedIndex].text : 'Ambershire (RP)';
        
        // 3. 挑战模式选项
        const professionSections = document.querySelectorAll('.addon-section.professions-section');
        let selectedChallengeModes = [];
        professionSections.forEach(section => {
            const h3 = section.querySelector('h3');
            if (h3 && h3.textContent.trim() === 'Leveling Challenge') {
                const challengeCheckboxes = section.querySelectorAll('.addon-checkbox:checked');
                const challengeModesFromLeveling = Array.from(challengeCheckboxes).map(cb => cb.nextElementSibling.textContent.trim());
                selectedChallengeModes = selectedChallengeModes.concat(challengeModesFromLeveling);
            }
        });
        
        // 4. 次要技能和职业技能
        let selectedSecondarySkills = [];
        
        // 获取次要技能
        const secondarySkills = document.querySelectorAll('.addon-section.secondary-skills-section .addon-checkbox:checked');
        const selectedSecondarySkillsFromSecondary = Array.from(secondarySkills).map(skill => {
            const name = skill.nextElementSibling.textContent.trim();
            const price = skill.nextElementSibling.nextElementSibling.textContent.trim();
            return { name, price };
        });
        
        // 获取职业技能
        professionSections.forEach(section => {
            const h3 = section.querySelector('h3');
            if (h3 && h3.textContent.trim() === 'Professions (Maximum 2)') {
                const professionCheckboxes = section.querySelectorAll('.profession-checkbox:checked');
                const professions = Array.from(professionCheckboxes).map(cb => {
                    const name = cb.nextElementSibling.textContent.trim();
                    const price = cb.nextElementSibling.nextElementSibling.textContent.trim();
                    return { name, price };
                });
                selectedSecondarySkills = selectedSecondarySkills.concat(professions);
            }
        });
        
        selectedSecondarySkills = [...selectedSecondarySkillsFromSecondary, ...selectedSecondarySkills];
        
        // 5. 副本钥匙
        const attunements = document.querySelectorAll('.addon-section.attunements-section .addon-checkbox:checked');
        const selectedAttunements = Array.from(attunements).map(cb => {
            const name = cb.nextElementSibling.textContent.trim();
            const price = cb.nextElementSibling.nextElementSibling.textContent.trim();
            return { name, price };
        });
        
        // 获取当前价格
        const currentPriceElement = document.querySelector('.current-price');
        const currentPrice = currentPriceElement ? currentPriceElement.textContent : '$45.00';
        
        // 生成文本内容
        let text = '==================================================\n';
        text += 'TURTLE WOW LEVELING SERVICE - ORDER SUMMARY\n';
        text += '==================================================\n\n';
        
        text += 'PRICE: ' + currentPrice + '\n\n';
        
        text += 'BASIC CONFIGURATION:\n';
        text += '- Level Range: ' + startLevel + ' - ' + endLevel + ' (' + levelRange + ' levels total)\n';
        text += '- Class: ' + characterClass + '\n';
        text += '- Faction: ' + faction + '\n';
        text += '- Realm: ' + realm + '\n\n';
        
        if (selectedChallengeModes.length > 0) {
            text += 'SELECTED CHALLENGE MODES:\n';
            selectedChallengeModes.forEach(mode => {
                text += '- ' + mode + '\n';
            });
            text += '\n';
        }
        
        if (selectedSecondarySkills.length > 0) {
            text += 'SELECTED SECONDARY SKILLS:\n';
            selectedSecondarySkills.forEach(skill => {
                text += '- ' + skill.name + ' ' + skill.price + '\n';
            });
            text += '\n';
        }
        
        if (selectedAttunements.length > 0) {
            text += 'SELECTED ATTUNEMENTS:\n';
            selectedAttunements.forEach(attunement => {
                text += '- ' + attunement.name + ' ' + attunement.price + '\n';
            });
            text += '\n';
        }
        
        text += 'PRICE INCLUDES:\n';
        text += '- ' + characterClass + ' Leveling Service\n';
        text += '- Level boost from ' + startLevel + ' to ' + endLevel + '\n';
        text += '- Character on ' + faction + ' faction in ' + realm + ' realm\n';
        
        selectedSecondarySkills.forEach(skill => {
            text += '- ' + skill.name + ' Training\n';
        });
        
        selectedAttunements.forEach(attunement => {
            text += '- ' + attunement.name + ' Key Quest\n';
        });
        
        text += '- Full manual operation, safe and reliable\n';
        text += '- Account security guarantee\n';
        text += '- Real-time progress updates\n\n';
        
        text += 'ESTIMATED COMPLETION TIME:\n';
        text += '- Basic level boost: approximately ' + Math.ceil(levelRange / 5) + ' - ' + Math.ceil(levelRange / 3) + ' days\n';
        
        if (selectedChallengeModes.length > 0) {
            text += '- Additional time for challenge modes: approximately ' + selectedChallengeModes.length * 2 + ' - ' + selectedChallengeModes.length * 3 + ' days\n';
        }
        
        if (selectedSecondarySkills.length > 0) {
            text += '- Additional time for secondary skills and profession skills: approximately ' + selectedSecondarySkills.length + ' - ' + selectedSecondarySkills.length * 2 + ' days\n';
        }
        
        if (selectedAttunements.length > 0) {
            text += '- Additional time for attunements: approximately ' + selectedAttunements.length + ' - ' + selectedAttunements.length * 2 + ' days\n';
        }
        
        text += '\n==================================================\n';
        text += 'Thank you for choosing our service!\n';
        text += 'Please contact us via the following channels:\n';
        text += '- WeChat: azd0069\n';
        text += '- Discord: not_straight\n';
        text += '==================================================';
        
        return text;
    }
    
    // 添加输入验证的即时反馈
    currentLevelInput.addEventListener('input', function() {
        const value = parseInt(this.value);
        if (isNaN(value) || value < 1 || value > 59) {
            this.style.borderColor = '#ef4444';
        } else {
            this.style.borderColor = '#2563eb';
        }
    });
    
    desiredLevelInput.addEventListener('input', function() {
        const value = parseInt(this.value);
        if (isNaN(value) || value < 2 || value > 60) {
            this.style.borderColor = '#ef4444';
        } else {
            this.style.borderColor = '#2563eb';
        }
    });
    
    // 失去焦点时恢复默认边框颜色
    currentLevelInput.addEventListener('blur', function() {
        this.style.borderColor = '#d1d5db';
    });
    
    desiredLevelInput.addEventListener('blur', function() {
        this.style.borderColor = '#d1d5db';
    });
    
    // 为附加选项复选框添加事件监听器
    addonCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateUI);
    });
    
    // 为profession单选按钮添加事件监听器
    professionRadios.forEach(radio => {
        radio.addEventListener('change', updateUI);
    });
    
    // stream选项已禁用，不再添加事件监听器
    
    // 价格详情相关事件监听器已移除
    
    // 初始化职业复选框限制
    initProfessionCheckboxLimit();
    
    // 为职业复选框添加事件监听器
    const professionCheckboxes = document.querySelectorAll('.profession-checkbox');
    professionCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateUI);
    });
    
    // 初始化UI
    updateUI();
    
    // 价格详情按钮提示功能已移除
    
    // 实现滑块交互（简化版）
    let isDragging = false;
    let activeHandle = null;
    
    // 添加滑块拖拽事件（鼠标和触摸）
    function startDrag(e) {
        // 尝试捕获事件，但不要阻止所有默认行为
        if (e.touches && e.touches.length === 1) {
            e.preventDefault();
        }
        isDragging = true;
        activeHandle = this;
        
        // 添加视觉反馈
        this.style.transform = 'scale(1.2)';
        this.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.3)';
        
        // 避免重复添加事件监听器
        document.removeEventListener('mousemove', handleDrag);
        document.removeEventListener('touchmove', handleDrag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchend', stopDrag);
        
        // 使用passive: false在移动设备上允许preventDefault
        document.addEventListener('mousemove', handleDrag);
        document.addEventListener('touchmove', handleDrag, { passive: false });
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchend', stopDrag);
    }
    
    function handleDrag(e) {
        if (!isDragging) return;
        
        const sliderTrack = document.querySelector('.slider-track');
        const trackRect = sliderTrack.getBoundingClientRect();
        const trackWidth = trackRect.width;
        
        // 获取触摸或鼠标位置
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        
        let newPosition = (clientX - trackRect.left) / trackWidth * 100;
        newPosition = Math.max(0, Math.min(100, newPosition));
        
        if (activeHandle === startHandle) {
            // 确保起始滑块不超过结束滑块
            const endPosition = parseFloat(endHandle.style.left || '35%');
            newPosition = Math.min(newPosition, endPosition - 1);
            
            // 应用新位置到起始滑块
            startHandle.style.left = `${newPosition}%`;
            
            // 更新起始等级 - 优化计算逻辑，确保滑块能够到达最左边并设置为1级
            let newLevel;
            if (newPosition < 1) {
                // 当滑块接近最左侧时，直接设置为1级
                newLevel = 1;
            } else {
                // 否则使用线性映射，但调整计算方式确保更准确的等级映射
                newLevel = Math.round((newPosition / 100) * 59) + 1;
            }
            currentLevelInput.value = Math.max(1, Math.min(59, newLevel));
        } else if (activeHandle === endHandle) {
            // 确保结束滑块不低于起始滑块
            const startPosition = parseFloat(startHandle.style.left || '0%');
            newPosition = Math.max(newPosition, startPosition + 1);
            
            // 应用新位置到结束滑块
            endHandle.style.left = `${newPosition}%`;
            
            // 更新目标等级 - 基于滑块位置正确计算等级
            const newLevel = Math.round((newPosition / 100) * 60);
            desiredLevelInput.value = Math.min(60, Math.max(2, newLevel));
        }
        
        updateUI();
    }
    
    function stopDrag() {
        if (activeHandle) {
            // 恢复视觉反馈
            activeHandle.style.transform = '';
            activeHandle.style.boxShadow = '';
        }
        
        isDragging = false;
        activeHandle = null;
        
        document.removeEventListener('mousemove', handleDrag);
        document.removeEventListener('touchmove', handleDrag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchend', stopDrag);
    }
    
    // 为滑块添加事件监听器
    [startHandle, endHandle].forEach(handle => {
        handle.addEventListener('mousedown', startDrag);
        handle.addEventListener('touchstart', startDrag, { passive: false });
    });
    
    // 为选择框添加简单的交互效果
    const selectElements = document.querySelectorAll('.option-select');
    selectElements.forEach(select => {
        select.addEventListener('focus', function() {
            this.style.borderColor = '#2563eb';
        });
        
        select.addEventListener('blur', function() {
            this.style.borderColor = '#d1d5db';
        });
    });
    
    // 为信息图标添加悬停和点击效果
    const infoIcons = document.querySelectorAll('.info-icon');
    infoIcons.forEach(icon => {
        // 添加提示信息（根据位置决定提示内容）
        let tooltipText = '';
        if (icon.parentElement.previousElementSibling && icon.parentElement.previousElementSibling.textContent.includes('Boost')) {
            tooltipText = '选择代练方式';
        } else if (icon.parentElement.previousElementSibling && icon.parentElement.previousElementSibling.textContent.includes('Faction')) {
            tooltipText = '选择阵营';
        }
        
        // 创建提示框
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = tooltipText;
        tooltip.style.position = 'absolute';
        tooltip.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        tooltip.style.color = 'white';
        tooltip.style.padding = '5px 10px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.fontSize = '12px';
        tooltip.style.zIndex = '1000';
        tooltip.style.opacity = '0';
        tooltip.style.transition = 'opacity 0.3s ease';
        tooltip.style.pointerEvents = 'none';
        document.body.appendChild(tooltip);
        
        icon.addEventListener('mouseover', function(e) {
            const rect = this.getBoundingClientRect();
            tooltip.style.left = `${rect.left + window.scrollX - 50}px`;
            tooltip.style.top = `${rect.top + window.scrollY - 30}px`;
            tooltip.style.opacity = '1';
        });
        
        icon.addEventListener('mouseout', function() {
            tooltip.style.opacity = '0';
        });
        
        // 触摸设备支持
        icon.addEventListener('touchstart', function(e) {
            e.preventDefault();
            const rect = this.getBoundingClientRect();
            tooltip.style.left = `${rect.left + window.scrollX - 50}px`;
            tooltip.style.top = `${rect.top + window.scrollY - 30}px`;
            tooltip.style.opacity = '1';
            
            // 2秒后自动隐藏提示
            setTimeout(() => {
                tooltip.style.opacity = '0';
            }, 2000);
        }, { passive: false });
    });
    
    // 立即显示页面，避免等待资源加载完成
    setTimeout(function() {
        document.body.classList.add('loaded');
    }, 0);
    
    // 价格详情相关重复事件监听器已移除

    // 为Safari添加额外的兼容性修复
    if (navigator.userAgent.indexOf('Safari') !== -1 && navigator.userAgent.indexOf('Chrome') === -1) {
        document.body.style.webkitTapHighlightColor = 'transparent';
        document.body.offsetHeight; // 触发重排
    }
});