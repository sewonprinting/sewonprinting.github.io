// 포트폴리오 데이터 관리 시스템

class PortfolioManager {
  constructor() {
    this.data = {
      categories: [],
      items: []
    };
    this.currentFilter = 'all';

    // GitHub 레포지토리 정보
    this.githubOwner = 'sewonprinting';
    this.githubRepo = 'sewonprinting.github.io';
    this.portfolioPath = 'images/portfolio';

    // 카테고리별 설명 매핑
    this.categoryDescriptions = {
      '메뉴판': ['칼라출력 + 코팅', '고급 코팅 마감', '다양한 사이즈 지원', '고급 마감 처리', '저렴한 메뉴판 제작'],
      '스프링제본': ['앞뒤 PP필름 포함', '다양한 색상 선택 가능', '대량 주문 가능', '고급 표지 옵션', '내구성 높은 마감'],
      '무선제본': ['표지칼라 무광코팅', '책자형 제본', '고급 마감처리', '대량 제작 가능', '맞춤형 옵션'],
      '책자제작': ['대량시 표지 선택가능', '예약시 당일 작업 가능', '다양한 제본 방식', '맞춤형 표지 디자인', '고급 인쇄'],
      '결산서.세무조정계산서': ['대량 제작 가능', '전문 제본', '회계사무소 납품'],
      '제안서': ['고급 제본', '맞춤형 제작', '고급 표지 옵션', '기업 맞춤형'],
      '도면출력제본': ['각종 도면 출력제본', '건축/인테리어 도면', '대형 출력 가능'],
      '카드.초대장': ['중앙절취선 포함', '엽서타입', '맞춤형 디자인', '고급 용지'],
      '팜플렛.전단지': ['고급 인쇄', '맞춤형 디자인', '대량 제작 가능'],
      '포토폴리오': ['고급 제작', '맞춤형 디자인', '고급 용지 옵션'],
      '탁상달력': ['고급 용지 옵션', '맞춤형 디자인', '기업 로고 인쇄'],
      '대봉투': ['고급 용지 옵션', '맞춤형 사이즈', '대량 제작']
    };

    // 카테고리별 타이틀 매핑
    this.titleMap = {
      '결산서.세무조정계산서': '세무조정계산서',
      '카드.초대장': '카드/초대장',
      '팜플렛.전단지': '팜플렛/전단지',
      '도면출력제본': '도면 출력 제본'
    };

    // 영어 카테고리 매핑 (한국어 파일명 → 영어)
    this.enCategoryMap = {
      '메뉴판': 'Menu Boards',
      '스프링제본': 'Spiral Binding',
      '무선제본': 'Perfect Binding',
      '책자제작': 'Booklet Production',
      '결산서.세무조정계산서': 'Financial Statements & Tax Adjustment',
      '제안서': 'Proposals',
      '도면출력제본': 'Blueprint Printing & Binding',
      '카드.초대장': 'Cards & Invitations',
      '팜플렛.전단지': 'Pamphlets & Flyers',
      '포토폴리오': 'Portfolios',
      '탁상달력': 'Desk Calendars',
      '대봉투': 'Large Envelopes'
    };

    // 영어 타이틀 매핑
    this.enTitleMap = {
      '메뉴판': 'Menu Board',
      '스프링제본': 'Spiral Binding',
      '무선제본': 'Perfect Binding',
      '책자제작': 'Booklet',
      '결산서.세무조정계산서': 'Financial Statement',
      '제안서': 'Proposal',
      '도면출력제본': 'Blueprint Binding',
      '카드.초대장': 'Card / Invitation',
      '팜플렛.전단지': 'Pamphlet / Flyer',
      '포토폴리오': 'Portfolio',
      '탁상달력': 'Desk Calendar',
      '대봉투': 'Large Envelope'
    };

    // 영어 설명 매핑
    this.enDescriptions = {
      '메뉴판': ['Color printing + Lamination', 'Premium lamination finish', 'Various sizes available', 'Premium finish', 'Affordable menu boards'],
      '스프링제본': ['Front/back PP film included', 'Various color options', 'Bulk orders available', 'Premium cover options', 'Durable finish'],
      '무선제본': ['Cover color matte coating', 'Booklet-style binding', 'Premium finish', 'Bulk production available', 'Custom options'],
      '책자제작': ['Cover selection for bulk orders', 'Same-day service with reservation', 'Various binding methods', 'Custom cover design', 'Premium printing'],
      '결산서.세무조정계산서': ['Bulk production available', 'Professional binding', 'Accounting office supply'],
      '제안서': ['Premium binding', 'Custom production', 'Premium cover options', 'Corporate custom'],
      '도면출력제본': ['Various blueprint printing', 'Architecture/Interior blueprints', 'Large format available'],
      '카드.초대장': ['Center perforation included', 'Postcard type', 'Custom design', 'Premium paper'],
      '팜플렛.전단지': ['Premium printing', 'Custom design', 'Bulk production available'],
      '포토폴리오': ['Premium production', 'Custom design', 'Premium paper options'],
      '탁상달력': ['Premium paper options', 'Custom design', 'Corporate logo printing'],
      '대봉투': ['Premium paper options', 'Custom sizes', 'Bulk production']
    };
  }

  // 카테고리명에서 타이틀 생성
  getTitle(category) {
    return this.titleMap[category] || category;
  }

  // 카테고리와 인덱스에서 설명 생성
  getDescription(category, index) {
    const descriptions = this.categoryDescriptions[category];
    if (descriptions && descriptions.length > 0) {
      return descriptions[index % descriptions.length];
    }
    return '고급 제작';
  }

  // GitHub API에서 이미지 목록을 가져와 포트폴리오 데이터 자동 생성
  async loadFromGitHub() {
    const apiUrl = `https://api.github.com/repos/${this.githubOwner}/${this.githubRepo}/contents/${this.portfolioPath}`;
    console.log('GitHub API에서 포트폴리오 이미지 로드:', apiUrl);

    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`GitHub API 오류: ${response.status}`);
    }

    const files = await response.json();
    const currentLang = window.i18nManager ? window.i18nManager.getCurrentLanguage() : 'ko';
    const isEnglish = currentLang === 'en';

    // 이미지 파일만 필터링
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const imageFiles = files.filter(f => {
      if (f.type !== 'file') return false;
      const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();
      return imageExtensions.includes(ext);
    });

    // 파일명 파싱해서 카테고리별 분류
    const categoryMap = new Map();
    imageFiles.forEach(f => {
      const nameWithoutExt = f.name.substring(0, f.name.lastIndexOf('.'));
      const match = nameWithoutExt.match(/^(.+)-(\d+)$/);
      if (match) {
        const category = match[1];
        const number = parseInt(match[2], 10);
        if (!categoryMap.has(category)) {
          categoryMap.set(category, []);
        }
        categoryMap.get(category).push({ file: f.name, number });
      }
    });

    // 카테고리 정렬 (한국어 키 기준)
    const koCategories = Array.from(categoryMap.keys()).sort();

    // 영어일 경우 카테고리명 변환
    const categories = isEnglish
      ? koCategories.map(c => this.enCategoryMap[c] || c)
      : koCategories;

    // 포트폴리오 아이템 생성
    const items = [];
    let id = 1;
    koCategories.forEach((koCategory, catIdx) => {
      const displayCategory = isEnglish ? (this.enCategoryMap[koCategory] || koCategory) : koCategory;
      const catFiles = categoryMap.get(koCategory);
      catFiles.sort((a, b) => a.number - b.number);
      catFiles.forEach((item, index) => {
        const title = isEnglish ? (this.enTitleMap[koCategory] || koCategory) : this.getTitle(koCategory);
        const descriptions = isEnglish ? this.enDescriptions[koCategory] : this.categoryDescriptions[koCategory];
        const description = descriptions && descriptions.length > 0
          ? descriptions[index % descriptions.length]
          : (isEnglish ? 'Premium production' : '고급 제작');

        items.push({
          id: id++,
          title: title,
          description: description,
          category: displayCategory,
          image: `images/portfolio/${item.file}`,
          alt: title
        });
      });
    });

    return { categories, items };
  }

  // 포트폴리오 데이터 로드 (GitHub API 우선, 실패시 JSON 파일 사용)
  async loadData() {
    try {
      // 1차: GitHub API에서 이미지 폴더 직접 읽기
      this.data = await this.loadFromGitHub();
      console.log('GitHub API에서 포트폴리오 데이터 자동 생성 성공:', this.data);
      return this.data;
    } catch (githubError) {
      console.warn('GitHub API 로드 실패, JSON 파일로 대체:', githubError.message);
    }

    try {
      // 2차: portfolio.json 파일에서 로드
      const currentLang = window.i18nManager ? window.i18nManager.getCurrentLanguage() : 'ko';
      const currentPath = window.location.pathname;
      let dataPath;
      const portfolioFile = currentLang === 'en' ? 'portfolio-en.json' : 'portfolio.json';

      if (currentPath.includes('/pages/')) {
        dataPath = `../data/${portfolioFile}`;
      } else {
        dataPath = `data/${portfolioFile}`;
      }

      console.log('포트폴리오 데이터 로드 시도:', dataPath);
      const response = await fetch(dataPath + '?t=' + Date.now());
      if (!response.ok) {
        throw new Error(`포트폴리오 데이터를 불러올 수 없습니다. Status: ${response.status}`);
      }

      this.data = await response.json();
      console.log('포트폴리오 JSON 데이터 로드 성공:', this.data);
      return this.data;
    } catch (error) {
      console.error('포트폴리오 데이터 로드 오류:', error);
      this.data = this.getBackupData();
      console.log('백업 데이터 사용');
      return this.data;
    }
  }

  // 백업 데이터 가져오기
  getBackupData() {
    return {
      categories: [
        "메뉴판",
        "스프링제본",
        "무선제본",
        "책자제작",
        "결산서.세무조정계산서",
        "제안서",
        "도면출력제본",
        "카드.초대장",
        "팜플렛.전단지",
        "포토폴리오"
      ],
      items: [
        {
          "id": 1,
          "title": "메뉴판",
          "description": "칼라출력 + 코팅",
          "category": "메뉴판",
          "image": "images/portfolio/메뉴판-1.webp",
          "alt": "메뉴판"
        },
        {
          "id": 2,
          "title": "스프링제본",
          "description": "앞뒤 PP필름 포함",
          "category": "스프링제본",
          "image": "images/portfolio/스프링제본-1.webp",
          "alt": "스프링제본"
        },
        {
          "id": 3,
          "title": "책자제작",
          "description": "대량시 표지 선택가능",
          "category": "책자제작",
          "image": "images/portfolio/책자제작-1.webp",
          "alt": "책자제작"
        }
      ]
    };
  }

  // 카테고리 필터 버튼 렌더링
  renderFilters(container) {
    if (!container) return;

    container.innerHTML = '';
    
    // 전체 보기 버튼
    const allButton = document.createElement('button');
    allButton.className = 'filter-btn active';
    allButton.setAttribute('data-filter', 'all');
    // 다국어 지원
    const allText = window.i18nManager && window.i18nManager.getCurrentLanguage() === 'en' ? 'All' : '전체 보기';
    allButton.textContent = allText;
    container.appendChild(allButton);

    // 카테고리별 버튼
    this.data.categories.forEach(category => {
      const button = document.createElement('button');
      button.className = 'filter-btn';
      button.setAttribute('data-filter', category);
      button.textContent = category.replace('.', '/');
      container.appendChild(button);
    });

    // 필터 이벤트 리스너 추가
    this.addFilterListeners(container);
  }

  // 포트폴리오 아이템 렌더링
  renderItems(container) {
    if (!container) return;

    container.innerHTML = '';

    const filteredItems = this.currentFilter === 'all' 
      ? this.data.items 
      : this.data.items.filter(item => item.category === this.currentFilter);

    filteredItems.forEach(item => {
      const itemElement = this.createItemElement(item);
      container.appendChild(itemElement);
    });

    // 갤러리 모달 이벤트 리스너 추가
    this.addGalleryListeners(container);
  }

  // 포트폴리오 아이템 요소 생성 (DOM API - XSS 방지)
  createItemElement(item) {
    const itemDiv = document.createElement('div');
    itemDiv.className = `portfolio-item ${item.category}`;
    itemDiv.setAttribute('data-category', item.category);
    itemDiv.setAttribute('data-id', item.id);

    const imagePath = `../${item.image}`;

    const img = document.createElement('img');
    img.src = imagePath;
    img.setAttribute('data-original-src', imagePath);
    img.alt = item.alt;
    img.className = 'portfolio-img';
    img.loading = 'lazy';

    const overlay = document.createElement('div');
    overlay.className = 'portfolio-overlay';

    const title = document.createElement('h3');
    title.className = 'portfolio-title';
    title.textContent = item.title;

    const desc = document.createElement('p');
    desc.className = 'portfolio-category';
    desc.textContent = item.description;

    overlay.appendChild(title);
    overlay.appendChild(desc);
    itemDiv.appendChild(img);
    itemDiv.appendChild(overlay);

    return itemDiv;
  }

  // 필터 이벤트 리스너 추가
  addFilterListeners(container) {
    const filterButtons = container.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        // 활성 버튼 변경
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // 현재 필터 업데이트
        this.currentFilter = button.getAttribute('data-filter');

        // 포트폴리오 아이템 다시 렌더링
        const portfolioGrid = document.querySelector('.portfolio-grid');
        this.renderItems(portfolioGrid);
      });
    });
  }

  // 갤러리 모달 이벤트 리스너 추가
  addGalleryListeners(container) {
    const portfolioItems = container.querySelectorAll('.portfolio-item');

    portfolioItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const title = item.querySelector('.portfolio-title').textContent;
        const category = item.querySelector('.portfolio-category').textContent;

        // 원본 이미지 경로 가져오기 (data-original-src 또는 mobile/pc 경로를 원본으로 변환)
        let originalSrc = img.getAttribute('data-original-src') || img.src;

        // mobile 또는 pc 경로를 원본 경로로 변환
        originalSrc = originalSrc.replace('/mobile/', '/').replace('/pc/', '/');

        this.showGalleryModal(originalSrc, title, category);
      });
    });
  }

  // 갤러리 모달 표시 (DOM API - XSS 방지)
  showGalleryModal(imgSrc, title, category) {
    // 기존 모달 제거
    const existingModal = document.querySelector('.gallery-modal');
    if (existingModal) {
      existingModal.remove();
    }

    // 새 모달 생성 (CSS 클래스 사용)
    const modal = document.createElement('div');
    modal.className = 'gallery-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const content = document.createElement('div');
    content.className = 'gallery-modal-content';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'gallery-modal-close';
    closeBtn.textContent = '\u00d7';
    closeBtn.setAttribute('aria-label', '닫기');

    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = title;
    img.className = 'gallery-modal-img';

    const info = document.createElement('div');
    info.className = 'gallery-modal-info';

    const infoTitle = document.createElement('h3');
    infoTitle.textContent = title;

    const infoCat = document.createElement('p');
    infoCat.textContent = category;

    info.appendChild(infoTitle);
    info.appendChild(infoCat);
    content.appendChild(closeBtn);
    content.appendChild(img);
    content.appendChild(info);
    modal.appendChild(content);
    document.body.appendChild(modal);

    setTimeout(() => { modal.style.opacity = '1'; }, 10);
    closeBtn.focus();

    const closeModal = () => {
      modal.style.opacity = '0';
      setTimeout(() => { modal.remove(); }, 300);
      document.removeEventListener('keydown', handleEscape);
    };

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    const handleEscape = (event) => {
      if (event.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', handleEscape);
  }

  // 새 포트폴리오 아이템 추가 (메모리에만 저장)
  addItem(item) {
    const newId = Math.max(...this.data.items.map(i => i.id), 0) + 1;
    const newItem = {
      ...item,
      id: newId
    };
    this.data.items.push(newItem);
    console.log('새 아이템이 메모리에 추가되었습니다. 영구 저장하려면 portfolio.json 파일을 직접 수정하세요.');
    return newItem;
  }

  // 포트폴리오 아이템 수정 (메모리에만 저장)
  updateItem(id, updatedItem) {
    const index = this.data.items.findIndex(item => item.id === parseInt(id));
    if (index !== -1) {
      this.data.items[index] = { ...this.data.items[index], ...updatedItem };
      console.log('아이템이 메모리에서 수정되었습니다. 영구 저장하려면 portfolio.json 파일을 직접 수정하세요.');
      return this.data.items[index];
    }
    return null;
  }

  // 포트폴리오 아이템 삭제 (메모리에만 저장)
  deleteItem(id) {
    const index = this.data.items.findIndex(item => item.id === parseInt(id));
    if (index !== -1) {
      const deletedItem = this.data.items.splice(index, 1)[0];
      console.log('아이템이 메모리에서 삭제되었습니다. 영구 저장하려면 portfolio.json 파일을 직접 수정하세요.');
      return deletedItem;
    }
    return null;
  }

  // 카테고리 추가 (메모리에만 저장)
  addCategory(categoryName) {
    if (!this.data.categories.includes(categoryName)) {
      this.data.categories.push(categoryName);
      console.log('카테고리가 메모리에 추가되었습니다. 영구 저장하려면 portfolio.json 파일을 직접 수정하세요.');
      return true;
    }
    return false;
  }

  // 카테고리 삭제 (메모리에만 저장)
  deleteCategory(categoryName) {
    const index = this.data.categories.indexOf(categoryName);
    if (index !== -1) {
      // 해당 카테고리의 아이템들도 삭제
      this.data.items = this.data.items.filter(item => item.category !== categoryName);
      this.data.categories.splice(index, 1);
      console.log('카테고리가 메모리에서 삭제되었습니다. 영구 저장하려면 portfolio.json 파일을 직접 수정하세요.');
      return true;
    }
    return false;
  }

  // ID로 아이템 찾기
  getItemById(id) {
    return this.data.items.find(item => item.id === parseInt(id));
  }

  // 카테고리별 아이템 수 반환
  getCategoryCounts() {
    const counts = {};
    this.data.categories.forEach(category => {
      counts[category] = this.data.items.filter(item => item.category === category).length;
    });
    return counts;
  }

  // 데이터 새로고침 (서버에서 최신 데이터 로드)
  async refreshData() {
    console.log('포트폴리오 데이터 새로고침 시작');
    await this.loadData();
    console.log('포트폴리오 데이터 새로고침 완료');
    return this.data;
  }

  // 전체 포트폴리오 렌더링 (필터와 아이템 모두)
  async renderPortfolio() {
    // 데이터 다시 로드
    await this.loadData();
    
    // 필터 버튼 렌더링
    const filterContainer = document.querySelector('.portfolio-filter');
    if (filterContainer) {
      this.renderFilters(filterContainer);
    }
    
    // 포트폴리오 아이템 렌더링
    const portfolioGrid = document.querySelector('.portfolio-grid');
    if (portfolioGrid) {
      this.renderItems(portfolioGrid);
    }
  }
}

// 전역 포트폴리오 매니저 인스턴스
window.portfolioManager = new PortfolioManager();