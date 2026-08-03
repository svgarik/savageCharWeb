export function useConditionTranslator() {
  const dictionary = {
    // Основные характеристики (Attributes)
    "attribute.agility.value": "Ловкость",
    "attribute.smarts.value": "Смекалка",
    "attribute.spirit.value": "Характер",
    "attribute.strength.value": "Сила",
    "attribute.vigor.value": "Выносливость",

    "attribute.agility.bonus": "Ловкость_(бонус)",
    "attribute.smarts.bonus": "Смекалка_(бонус)",
    "attribute.spirit.bonus": "Характер_(бонус)",
    "attribute.strength.bonus": "Сила_(бонус)",
    "attribute.vigor.bonus": "Выносливость_(бонус)",

    // Второстепенные характеристики (Derived Stats)
    "attribute.pace": "Шаг",
    "attribute.run": "Бег",
    "attribute.parry": "Защита",
    "attribute.toughness": "Стойкость",
    "attribute.armor": "Броня",
    "attribute.hp": "Здоровье",
    "attribute.maxFatigue": "Макс. усталость",
    "attribute.size": "Размер"
  };

  const getAvailableParameters = (skills) => {
    const extendedDictionary = { ...dictionary };

    if (Array.isArray(skills)) {
      skills.forEach((skill) => {
        if (skill && skill.name) {
          // Добавляем значение (уровень навыка)
          extendedDictionary[`skill.${skill.name}.value`] = skill.name;
          // Добавляем бонус навыка
          extendedDictionary[`skill.${skill.name}.bonus`] = `${skill.name}(Бонус)`;
        }
      });
    }

    console.log(extendedDictionary)

    return extendedDictionary
  }

  const translate = (key) => {
    if (!key) return '';

    const skillMatch = key.match(/^skill\.([^.]+)/i);

    if (skillMatch) {
      const name = skillMatch[1];
      return skillMatch[1];
    }
    return dictionary[key] || key;
  };

  const translateFormula = (formula) => {
    if (!formula) return '';
      let result = String(formula);

      result = result.replace(/skill\.([\wа-яА-ЯёЁ]+)\.[\wа-яА-ЯёЁ]+/gi, (match, skillName) => {
        return skillName;
      });

      const keys = Object.keys(dictionary);
      keys.forEach(key => {
        if (key.startsWith('skill.')) return;

        const safeKey = key.replace(/\./g, '\\.');
        const regex = new RegExp(`\\b${safeKey}\\b`, 'gi');
        result = result.replace(regex, dictionary[key]);
      });

      return result;
  };

  const formatCondition = (cond) => {
    const p = translate(cond.parameter);
    const v = translateFormula(cond.value);

    return `${p} ${cond.operand} ${v}`;
  };

  return { translate, formatCondition, getAvailableParameters };
}

export default useConditionTranslator;
