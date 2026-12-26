/**
 * カテゴリの表示方法の設定と、共通ナビゲーション
 *
 * PROJECT_TAGS    : # Projects ページに画像カードで表示するカテゴリ（絞り込みボタンになる）
 * LIST_CATEGORIES : # Projects と並ぶ見出しになり、文字だけのリストページで表示するカテゴリ
 *
 * 表示方法を変えたいときは、カテゴリ名をもう一方の配列に移すだけでよい。
 */
const PROJECT_TAGS = ['Design', 'Research', 'Reading', 'Publication', 'Event'];
const LIST_CATEGORIES = ['Thesis'];

/** tags 列の文字列をカテゴリ名の配列にする */
function getTags(project) {
    return (project.tags || '').split(/[\s,、\/#]+/).filter(Boolean);
}

/** リストページだけに表示する項目か（すべてのタグがリスト用カテゴリなら true） */
function isListOnly(project) {
    const tags = getTags(project);
    return tags.length > 0 && tags.every(tag => LIST_CATEGORIES.includes(tag));
}

/** リストページのURL */
function listPageUrl(category) {
    return `list.html?category=${encodeURIComponent(category)}`;
}

/**
 * 「# Projects  # Thesis」のナビゲーションを描画する
 * @param {string} current 現在のページ（'Projects' またはカテゴリ名）
 */
function renderSectionNav(current) {
    const container = document.getElementById('section-nav');
    const items = [{ name: 'Projects', href: 'index.html' }]
        .concat(LIST_CATEGORIES.map(name => ({ name, href: listPageUrl(name) })));

    items.forEach(({ name, href }) => {
        const link = document.createElement('a');
        link.href = href;
        link.className = 'section-link title-text';
        link.textContent = `# ${name}`;
        if (name === current) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
        container.appendChild(link);
    });
}
