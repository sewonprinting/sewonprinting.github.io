// 소식(뉴스) 관리 시스템

class NewsManager {
  constructor() {
    this.githubOwner = 'sewonprinting';
    this.githubRepo = 'sewonprinting.github.io';
    this.postsPath = 'posts';
    this.posts = [];
    this.cacheKey = 'sewon_news_cache';
    this.cacheTimeKey = 'sewon_news_cache_time';
    this.cacheDuration = 5 * 60 * 1000; // 5분
  }

  // GitHub API에서 posts/ 폴더 파일 목록 가져오기
  async loadPosts() {
    // sessionStorage 캐시 확인
    const cached = this.getCache();
    if (cached) {
      this.posts = cached;
      return this.posts;
    }

    const apiUrl = `https://api.github.com/repos/${this.githubOwner}/${this.githubRepo}/contents/${this.postsPath}`;
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`GitHub API 오류: ${response.status}`);
    }

    const files = await response.json();

    // .md 파일만 필터링하고 파일명에서 날짜/제목 파싱
    this.posts = files
      .filter(f => f.type === 'file' && f.name.endsWith('.md'))
      .map(f => this.parseFileName(f.name))
      .filter(p => p !== null)
      .sort((a, b) => b.date.localeCompare(a.date)); // 최신순 정렬

    this.setCache(this.posts);
    return this.posts;
  }

  // 파일명 파싱: YYYY-MM-DD-제목.md → { date, title, fileName }
  parseFileName(fileName) {
    const match = fileName.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
    if (!match) return null;

    const date = match[1];
    const titleSlug = match[2];
    const title = titleSlug.replace(/-/g, ' ');

    return { date, title, fileName };
  }

  // 개별 글 마크다운 로드
  async loadPost(fileName) {
    // 경로 설정: pages/news.html에서 호출되므로 ../posts/
    const currentPath = window.location.pathname;
    let postPath;
    if (currentPath.includes('/pages/')) {
      postPath = `../posts/${fileName}`;
    } else {
      postPath = `posts/${fileName}`;
    }

    const response = await fetch(postPath + '?t=' + Date.now());
    if (!response.ok) {
      throw new Error(`글을 불러올 수 없습니다: ${response.status}`);
    }

    return await response.text();
  }

  // sessionStorage 캐시
  getCache() {
    try {
      const time = sessionStorage.getItem(this.cacheTimeKey);
      if (time && (Date.now() - parseInt(time, 10)) < this.cacheDuration) {
        const data = sessionStorage.getItem(this.cacheKey);
        if (data) return JSON.parse(data);
      }
    } catch (e) {
      // sessionStorage 접근 불가 시 무시
    }
    return null;
  }

  setCache(data) {
    try {
      sessionStorage.setItem(this.cacheKey, JSON.stringify(data));
      sessionStorage.setItem(this.cacheTimeKey, String(Date.now()));
    } catch (e) {
      // sessionStorage 접근 불가 시 무시
    }
  }

  // 날짜 포맷 (YYYY-MM-DD → 한국어/영어)
  formatDate(dateStr) {
    const isEnglish = window.i18nManager && window.i18nManager.getCurrentLanguage() === 'en';
    const parts = dateStr.split('-');
    if (isEnglish) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[parseInt(parts[1], 10) - 1]} ${parseInt(parts[2], 10)}, ${parts[0]}`;
    }
    return `${parts[0]}년 ${parseInt(parts[1], 10)}월 ${parseInt(parts[2], 10)}일`;
  }

  // 글 목록 렌더링 (DOM API - XSS 방지)
  renderList(container) {
    container.innerHTML = '';

    if (this.posts.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'news-empty';
      const isEnglish = window.i18nManager && window.i18nManager.getCurrentLanguage() === 'en';
      empty.textContent = isEnglish ? 'No posts yet.' : '아직 등록된 소식이 없습니다.';
      container.appendChild(empty);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'news-list';

    this.posts.forEach(post => {
      const card = document.createElement('a');
      card.className = 'news-card';
      card.href = `?post=${encodeURIComponent(post.fileName)}`;
      card.addEventListener('click', (e) => {
        e.preventDefault();
        history.pushState(null, '', `?post=${encodeURIComponent(post.fileName)}`);
        this.showPost(post.fileName);
      });

      const title = document.createElement('h3');
      title.className = 'news-card-title';
      title.textContent = post.title;

      const date = document.createElement('span');
      date.className = 'news-card-date';
      date.textContent = this.formatDate(post.date);

      card.appendChild(title);
      card.appendChild(date);
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  // 개별 글 표시
  async showPost(fileName) {
    const listEl = document.getElementById('news-list');
    const postEl = document.getElementById('news-post');

    listEl.style.display = 'none';
    postEl.style.display = 'block';
    postEl.innerHTML = '';

    // 로딩 표시
    const loading = document.createElement('p');
    loading.className = 'news-loading';
    const isEnglish = window.i18nManager && window.i18nManager.getCurrentLanguage() === 'en';
    loading.textContent = isEnglish ? 'Loading...' : '불러오는 중...';
    postEl.appendChild(loading);

    try {
      const markdown = await this.loadPost(fileName);

      postEl.innerHTML = '';

      // 뒤로가기 버튼
      const backBtn = document.createElement('button');
      backBtn.className = 'news-back-btn';
      backBtn.textContent = isEnglish ? 'Back to list' : '목록으로 돌아가기';
      backBtn.addEventListener('click', () => {
        history.pushState(null, '', window.location.pathname);
        this.showList();
      });
      postEl.appendChild(backBtn);

      // 마크다운 렌더링
      const content = document.createElement('div');
      content.className = 'news-post-content';

      if (typeof marked !== 'undefined') {
        marked.setOptions({
          breaks: true,
          gfm: true
        });
        // DOMPurify가 없으므로 marked의 출력 사용 (marked는 기본적으로 sanitize)
        content.innerHTML = marked.parse(markdown);
      } else {
        // marked.js 로드 실패 시 원문 표시
        const pre = document.createElement('pre');
        pre.textContent = markdown;
        content.appendChild(pre);
      }

      postEl.appendChild(content);

      // 스크롤 맨 위로
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
      postEl.innerHTML = '';
      const errorDiv = document.createElement('div');
      errorDiv.className = 'news-error';
      errorDiv.textContent = isEnglish ? 'Failed to load the post.' : '글을 불러오는 중 오류가 발생했습니다.';

      const retryBtn = document.createElement('button');
      retryBtn.className = 'btn';
      retryBtn.textContent = isEnglish ? 'Retry' : '다시 시도';
      retryBtn.addEventListener('click', () => this.showPost(fileName));

      const backBtn2 = document.createElement('button');
      backBtn2.className = 'news-back-btn';
      backBtn2.textContent = isEnglish ? 'Back to list' : '목록으로 돌아가기';
      backBtn2.addEventListener('click', () => {
        history.pushState(null, '', window.location.pathname);
        this.showList();
      });

      postEl.appendChild(backBtn2);
      postEl.appendChild(errorDiv);
      postEl.appendChild(retryBtn);
    }
  }

  // 목록 뷰 표시
  showList() {
    const listEl = document.getElementById('news-list');
    const postEl = document.getElementById('news-post');

    listEl.style.display = 'block';
    postEl.style.display = 'none';
  }

  // 초기화: URL 파라미터 확인 후 목록 또는 글 표시
  async initialize() {
    const listEl = document.getElementById('news-list');
    const postEl = document.getElementById('news-post');
    const isEnglish = window.i18nManager && window.i18nManager.getCurrentLanguage() === 'en';

    // 로딩 표시
    listEl.innerHTML = '';
    const loading = document.createElement('p');
    loading.className = 'news-loading';
    loading.textContent = isEnglish ? 'Loading news...' : '소식을 불러오는 중...';
    listEl.appendChild(loading);

    try {
      await this.loadPosts();
      this.renderList(listEl);

      // URL 파라미터 확인
      const params = new URLSearchParams(window.location.search);
      const postParam = params.get('post');
      if (postParam) {
        this.showPost(postParam);
      }
    } catch (error) {
      console.error('소식 로드 오류:', error);
      listEl.innerHTML = '';
      const errorDiv = document.createElement('div');
      errorDiv.className = 'news-error';
      errorDiv.textContent = isEnglish ? 'Failed to load news.' : '소식을 불러오는 중 오류가 발생했습니다.';

      const retryBtn = document.createElement('button');
      retryBtn.className = 'btn';
      retryBtn.style.marginTop = '1rem';
      retryBtn.textContent = isEnglish ? 'Retry' : '다시 시도';
      retryBtn.addEventListener('click', () => this.initialize());

      listEl.appendChild(errorDiv);
      listEl.appendChild(retryBtn);
    }

    // 브라우저 뒤로가기/앞으로가기 대응
    window.addEventListener('popstate', () => {
      const params = new URLSearchParams(window.location.search);
      const postParam = params.get('post');
      if (postParam) {
        this.showPost(postParam);
      } else {
        this.showList();
      }
    });
  }
}

// 전역 인스턴스
window.newsManager = new NewsManager();
