
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var primaryNav = document.getElementById('primaryNav');
  if(navToggle && primaryNav){
    navToggle.addEventListener('click', function(){
      var open = primaryNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    primaryNav.addEventListener('click', function(e){
      if(e.target.tagName === 'A'){
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded','false');
      }
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* ---------- 栏目筛选 + 搜索 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#itemGrid .item-card'));
  var searchInput = document.getElementById('kwSearch');
  var searchBtn = document.getElementById('searchBtn');
  var resetBtn = document.getElementById('resetBtn');
  var searchHint = document.getElementById('searchHint');
  var currentFilter = 'all';

  function applyFilter(){
    var kw = (searchInput && searchInput.value ? searchInput.value : '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var tag = (card.getAttribute('data-tag') || '').toLowerCase();
      var title = (card.getAttribute('data-title') || '').toLowerCase();
      var text = card.textContent.toLowerCase();
      var matchTag = (currentFilter === 'all') || (tag === currentFilter.toLowerCase());
      var matchKw = !kw || title.indexOf(kw) > -1 || tag.indexOf(kw) > -1 || text.indexOf(kw) > -1;
      var show = matchTag && matchKw;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    if(searchHint){
      if(visible === 0){
        searchHint.textContent = '未匹配到相关栏目，请更换关键词或点击“全部”查看全部栏目。';
      }else{
        searchHint.textContent = '当前显示 ' + visible + ' 个栏目' +
          (kw ? '，关键词：“' + kw + '”' : '') +
          (currentFilter !== 'all' ? '，标签：' + currentFilter : '') + '。';
      }
    }
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      currentFilter = chip.getAttribute('data-filter') || 'all';
      chips.forEach(function(c){
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      applyFilter();
    });
  });

  if(searchBtn){
    searchBtn.addEventListener('click', applyFilter);
  }
  if(searchInput){
    searchInput.addEventListener('input', applyFilter);
    searchInput.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){
        e.preventDefault();
        applyFilter();
      }
    });
  }
  if(resetBtn){
    resetBtn.addEventListener('click', function(){
      if(searchInput) searchInput.value = '';
      currentFilter = 'all';
      chips.forEach(function(c){
        c.setAttribute('aria-pressed', c.getAttribute('data-filter') === 'all' ? 'true' : 'false');
      });
      applyFilter();
      showToast('已重置筛选条件');
    });
  }

  /* ---------- 点赞 ---------- */
  Array.prototype.slice.call(document.querySelectorAll('.like-btn')).forEach(function(btn){
    btn.addEventListener('click', function(){
      var numEl = btn.querySelector('.like-num');
      var liked = btn.classList.toggle('liked');
      btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      if(numEl){
        var n = parseInt(numEl.textContent, 10) || 0;
        numEl.textContent = liked ? (n + 1) : Math.max(0, n - 1);
      }
    });
  });

  /* ---------- 收藏 ---------- */
  Array.prototype.slice.call(document.querySelectorAll('.fav-btn')).forEach(function(btn){
    btn.addEventListener('click', function(){
      var saved = btn.classList.toggle('saved');
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.textContent = saved ? '已收藏' : '收藏';
      showToast(saved ? '已加入收藏' : '已取消收藏');
    });
  });

  /* ---------- FAQ 折叠 ---------- */
  Array.prototype.slice.call(document.querySelectorAll('.faq-q')).forEach(function(q){
    q.addEventListener('click', function(){
      var item = q.parentElement;
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyLink');
  if(copyBtn){
    copyBtn.addEventListener('click', function(){
      var url = window.location.href;
      function fallback(){
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly','');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        try{ document.execCommand('copy'); }catch(e){}
        document.body.removeChild(ta);
        showToast('链接已复制到剪贴板');
      }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(function(){
          showToast('链接已复制到剪贴板');
        }).catch(fallback);
      }else{
        fallback();
      }
    });
  }

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  if(shareBtn){
    shareBtn.addEventListener('click', function(){
      var title = document.title;
      var url = window.location.href;
      if(navigator.share){
        navigator.share({title: title, url: url}).catch(function(){});
      }else{
        showToast('可复制本页链接后分享给朋友');
      }
    });
  }

  /* ---------- 留言提交 ---------- */
  var submitComment = document.getElementById('submitComment');
  var commentInput = document.getElementById('commentInput');
  if(submitComment){
    submitComment.addEventListener('click', function(){
      var v = commentInput ? commentInput.value.trim() : '';
      if(v.length < 2){
        showToast('请先输入至少 2 个字的留言内容');
        if(commentInput) commentInput.focus();
        return;
      }
      commentInput.value = '';
      showToast('留言已提交，感谢你的反馈');
    });
  }

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    if(!toTop) return;
    if(window.scrollY > 420){
      toTop.classList.add('show');
    }else{
      toTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  if(toTop){
    toTop.addEventListener('click', function(){
      window.scrollTo({top:0, behavior:'smooth'});
    });
  }

  /* ---------- 键盘：Esc 关闭导航 ---------- */
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && primaryNav && primaryNav.classList.contains('open')){
      primaryNav.classList.remove('open');
      if(navToggle){
        navToggle.setAttribute('aria-expanded','false');
        navToggle.focus();
      }
    }
  });
})();
