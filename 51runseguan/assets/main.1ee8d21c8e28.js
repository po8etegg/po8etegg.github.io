
(function () {
  "use strict";

  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2400);
  }

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById("navToggle");
  var siteNav = document.getElementById("siteNav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    siteNav.addEventListener("click", function (e) {
      var target = e.target;
      while (target && target !== siteNav) {
        if (target.tagName === "A") {
          if (window.innerWidth < 1024) {
            siteNav.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
          }
          break;
        }
        target = target.parentNode;
      }
    });
  }

  /* ---------- 滚动高亮 + 回到顶部 ---------- */
  var toTop = document.getElementById("toTop");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (toTop) {
      if (y > 420) toTop.classList.add("show");
      else toTop.classList.remove("show");
    }
    var current = null;
    sections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top <= 140) current = sec;
    });
    if (!current) current = sections[0];
    navLinks.forEach(function (a) {
      var id = a.getAttribute("href");
      if (current && id === "#" + current.id) a.classList.add("active");
      else a.classList.remove("active");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 词条搜索与标签筛选 ---------- */
  var searchInput = document.getElementById("topicSearch");
  var clearSearch = document.getElementById("clearSearch");
  var chipBar = document.getElementById("chipBar");
  var topicList = document.getElementById("topicList");
  var emptyState = document.getElementById("emptyState");
  var resultCount = document.getElementById("resultCount");
  var cards = topicList ? Array.prototype.slice.call(topicList.querySelectorAll(".topic-card")) : [];
  var activeTag = "all";

  function applyFilter() {
    var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var shown = 0;
    cards.forEach(function (card) {
      var tag = card.getAttribute("data-tag") || "";
      var kw = (card.getAttribute("data-keywords") || "") + " " + card.textContent;
      var matchTag = activeTag === "all" || tag === activeTag;
      var matchText = q === "" || kw.toLowerCase().indexOf(q) !== -1;
      var ok = matchTag && matchText;
      card.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    if (resultCount) {
      resultCount.textContent = "共 " + shown + " 条词条";
    }
    if (emptyState) {
      if (shown === 0) emptyState.classList.add("show");
      else emptyState.classList.remove("show");
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        applyFilter();
      }
    });
  }
  if (clearSearch) {
    clearSearch.addEventListener("click", function () {
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      activeTag = "all";
      if (chipBar) {
        Array.prototype.slice.call(chipBar.querySelectorAll(".chip")).forEach(function (c) {
          c.setAttribute("aria-pressed", c.getAttribute("data-tag") === "all" ? "true" : "false");
        });
      }
      applyFilter();
      showToast("已清空搜索，显示全部词条");
    });
  }
  if (chipBar) {
    chipBar.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".chip") : null;
      if (!btn) return;
      activeTag = btn.getAttribute("data-tag") || "all";
      Array.prototype.slice.call(chipBar.querySelectorAll(".chip")).forEach(function (c) {
        c.setAttribute("aria-pressed", c === btn ? "true" : "false");
      });
      applyFilter();
    });
  }

  /* ---------- 词条点击复制标题 ---------- */
  if (topicList) {
    topicList.addEventListener("click", function (e) {
      var card = e.target.closest ? e.target.closest(".topic-card") : null;
      if (!card) return;
      var h3 = card.querySelector("h3");
      var text = h3 ? h3.textContent.trim() : "";
      if (!text) return;
      copyText(text).then(function (ok) {
        showToast(ok ? "已复制词条标题：" + text : "复制失败，请手动选择文字复制");
      });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  /* ---------- 页脚搜索：跳转并过滤 ---------- */
  var footerForm = document.getElementById("footerSearchForm");
  var footerInput = document.getElementById("footerSearchInput");
  if (footerForm && footerInput) {
    footerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = footerInput.value.trim();
      if (!q) {
        showToast("请输入要搜索的关键词");
        footerInput.focus();
        return;
      }
      if (searchInput) {
        searchInput.value = q;
        activeTag = "all";
        if (chipBar) {
          Array.prototype.slice.call(chipBar.querySelectorAll(".chip")).forEach(function (c) {
            c.setAttribute("aria-pressed", c.getAttribute("data-tag") === "all" ? "true" : "false");
          });
        }
        applyFilter();
      }
      var topics = document.getElementById("topics");
      if (topics) topics.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("已在词条区搜索：" + q);
    });
  }

  /* ---------- 自检清单勾选 ---------- */
  var checkList = document.getElementById("checkList");
  if (checkList) {
    var items = Array.prototype.slice.call(checkList.querySelectorAll("li"));
    items.forEach(function (li) {
      var tick = li.querySelector(".tick");
      li.setAttribute("tabindex", "0");
      li.setAttribute("role", "checkbox");
      li.setAttribute("aria-checked", "false");
      li.style.cursor = "pointer";
      function toggle() {
        var now = li.getAttribute("aria-checked") === "true";
        li.setAttribute("aria-checked", now ? "false" : "true");
        if (tick) tick.textContent = now ? String(items.indexOf(li) + 1) : "✓";
        li.style.color = now ? "" : "var(--ink-soft)";
      }
      li.addEventListener("click", toggle);
      li.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById("likeBtn");
  var likeCount = document.getElementById("likeCount");
  var baseLikes = 128;
  var liked = false;
  if (likeBtn && likeCount) {
    likeBtn.addEventListener("click", function () {
      liked = !liked;
      likeBtn.setAttribute("aria-pressed", liked ? "true" : "false");
      likeCount.textContent = String(liked ? baseLikes + 1 : baseLikes);
      showToast(liked ? "已标记为有帮助，感谢反馈" : "已取消标记");
    });
  }

  /* ---------- 收藏状态切换 ---------- */
  var saveBtn = document.getElementById("saveBtn");
  var saveLabel = document.getElementById("saveLabel");
  var saved = false;
  if (saveBtn && saveLabel) {
    saveBtn.addEventListener("click", function () {
      saved = !saved;
      saveBtn.setAttribute("aria-pressed", saved ? "true" : "false");
      saveLabel.textContent = saved ? "已收藏本页清单" : "收藏本页清单";
      showToast(saved ? "已收藏，稍后可回来继续核对" : "已取消收藏");
    });
  }

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      copyText(url).then(function (ok) {
        showToast(ok ? "页面链接已复制到剪贴板" : "复制失败，请手动复制地址栏链接");
      });
    });
  }

  /* ---------- 分享提示 ---------- */
  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var url = window.location.href;
      var title = "51润色官网_中文润色工具_51润色使用指南";
      if (navigator.share) {
        navigator.share({ title: title, url: url }).then(function () {
          showToast("已打开系统分享面板");
        }).catch(function () {
          showToast("可将当前链接粘贴发送给需要的人");
        });
      } else {
        copyText(title + " " + url).then(function (ok) {
          showToast(ok ? "分享文案已复制，可直接粘贴发送" : "请手动复制地址栏链接分享");
        });
      }
    });
  }

  /* ---------- FAQ 展开折叠 ---------- */
  var faqList = document.getElementById("faqList");
  if (faqList) {
    Array.prototype.slice.call(faqList.querySelectorAll(".faq-q")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.parentNode;
        var isOpen = item.classList.contains("open");
        Array.prototype.slice.call(faqList.querySelectorAll(".faq-item")).forEach(function (it) {
          it.classList.remove("open");
          var q = it.querySelector(".faq-q");
          if (q) q.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }
})();
