
/* =========================================================
   INV INTERACTIVE - FULL FIX
========================================================= */
(function(){

  if(window.InvSafePlusReady){
    return;
  }

  window.InvSafePlusReady = true;

  function ready(fn){
    if(document.readyState === "loading"){
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    }else{
      fn();
    }
  }

  ready(function(){

    const body = document.body;

    if(!body || body.classList.contains("elementor-editor-active")){
      return;
    }

    let overlay = document.getElementById("invPopupOverlay");

    if(!overlay){
      overlay = document.createElement("div");
      overlay.id = "invPopupOverlay";
      overlay.setAttribute("aria-hidden", "true");
      document.body.appendChild(overlay);
    }

    let activePopup = null;
    let refreshTimer = null;

    /* =========================================================
       KUNCI SCROLL BODY (AMAN UNTUK iOS)
    ========================================================= */

    /* Tanpa position:fixed dan tanpa scrollTo, jadi posisi scroll
       tidak melompat/memantul saat popup dibuka atau ditutup */
    const rootEl = document.documentElement;

    function lockScroll(){
      rootEl.classList.add("inv-scroll-lock");
    }

    function unlockScroll(){
      rootEl.classList.remove("inv-scroll-lock");
    }

    /* =========================================================
       SOUND EFFECT POPUP
    ========================================================= */

    const invPopupSound = new Audio(
      "https://bridesspace.my.id/wp-content/uploads/2026/07/popup-1.mp3"
    );
    invPopupSound.preload = "auto";
    invPopupSound.volume = 0.7;

    function playPopupSound(){
      try{
        invPopupSound.currentTime = 0;
        const playPromise = invPopupSound.play();

        if(playPromise && typeof playPromise.catch === "function"){
          playPromise.catch(function(){});
        }
      }catch(error){}
    }

    const invCloseSound = new Audio(
      "https://bridesspace.my.id/wp-content/uploads/2026/07/close-popup.mp3"
    );
    invCloseSound.preload = "auto";
    invCloseSound.volume = 0.7;

    function playCloseSound(){
      try{
        invCloseSound.currentTime = 0;
        invCloseSound.play().catch(function(){});
      }catch(error){}
    }

    /* =========================================================
       HELPER
    ========================================================= */

    function isValidHashSelector(value){
      return typeof value === "string" && /^#[A-Za-z][\w\-:.]*$/.test(value.trim());
    }

    function getTriggerTarget(trigger){

      if(!trigger){
        return "";
      }

      const dataTarget = trigger.getAttribute("data-target");

      if(isValidHashSelector(dataTarget)){
        return dataTarget.trim();
      }

      const link = trigger.matches("a[href]")
        ? trigger
        : trigger.querySelector("a[href]");

      if(link){
        const href = link.getAttribute("href");

        if(isValidHashSelector(href)){
          return href.trim();
        }
      }

      return "";
    }

    function cleanLabelText(value){

      if(!value){
        return "";
      }

      value = String(value).trim();

      if(!value){
        return "";
      }

      if(value.charAt(0) === "#"){
        value = value.substring(1);
      }

      if(value.indexOf("#") > -1){
        value = value.split("#").pop();
      }

      value = value
        .replace(/^popup[-_]/i, "")
        .replace(/^section[-_]/i, "")
        .replace(/^inv[-_]/i, "")
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      value = value.replace(/\w\S*/g, function(txt){
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
      });

      return value;
    }

    function getLabelFromTrigger(trigger){

      if(!trigger){
        return "";
      }

      const direct =
        trigger.getAttribute("data-title") ||
        trigger.getAttribute("data-label") ||
        trigger.getAttribute("aria-label") ||
        trigger.getAttribute("title");

      if(direct){
        return cleanLabelText(direct);
      }

      const link = trigger.matches("a")
        ? trigger
        : trigger.querySelector("a[href]");

      if(link){
        const linkLabel =
          link.getAttribute("data-title") ||
          link.getAttribute("data-label") ||
          link.getAttribute("aria-label") ||
          link.getAttribute("title") ||
          link.getAttribute("href");

        if(linkLabel){
          return cleanLabelText(linkLabel);
        }
      }

      return cleanLabelText(trigger.getAttribute("data-target"));
    }

    /* =========================================================
       HOVER LABEL
    ========================================================= */

    function getLabelHost(trigger){

      if(!trigger){
        return null;
      }

      /* IMG tidak boleh memiliki child, gunakan parent sebagai host label */
      if(trigger.tagName === "IMG"){
        const host =
          trigger.closest(".elementor-widget-container") ||
          trigger.parentElement;

        if(host){
          host.classList.add("inv-label-host");

          if(trigger.classList.contains("inv-label-bottom")){
            host.classList.add("inv-label-bottom");
          }
        }

        return host;
      }

      return trigger;
    }

    function initHoverLabels(scope){

      const root = scope || document;
      const triggers = root.querySelectorAll(".inv-object, .inv-hotspot");

      triggers.forEach(function(trigger){

        const host = getLabelHost(trigger);

        if(!host){
          return;
        }

        if(host.querySelector(":scope > .inv-hover-label")){
          return;
        }

        const labelText = getLabelFromTrigger(trigger);

        if(!labelText){
          return;
        }

        trigger.setAttribute("data-inv-label", labelText);

        const label = document.createElement("span");
        label.className = "inv-hover-label";
        label.textContent = labelText;

        host.appendChild(label);
      });
    }

    /* =========================================================
       FORCE LOAD OBJECT
    ========================================================= */

    const objectImageSelector = [
      ".inv-main-stage .inv-object img",
      ".inv-main-stage .inv-hotspot img",
      ".inv-main-stage img.inv-object",
      ".inv-main-stage img.inv-hotspot"
    ].join(",");

    function copyLazyAttribute(element, targetAttribute, candidates){

      if(!element){
        return;
      }

      for(let i = 0; i < candidates.length; i++){
        const value = element.getAttribute(candidates[i]);

        if(value){
          element.setAttribute(targetAttribute, value);
          return;
        }
      }
    }

    function forceLoadPictureSources(img){

      const picture = img.closest("picture");

      if(!picture){
        return;
      }

      picture.querySelectorAll("source").forEach(function(source){
        copyLazyAttribute(source, "srcset", [
          "data-srcset",
          "data-lazy-srcset"
        ]);
      });
    }

    function forceLoadImage(img, index){

      if(!img || img.dataset.invPreloaded === "yes"){
        return;
      }

      img.dataset.invPreloaded = "yes";

      /* Semua object dimuat sejak awal walau berada di bagian bawah stage */
      img.setAttribute("loading", "eager");
      img.setAttribute("decoding", "async");

      /* FIX iOS: prioritas tinggi hanya untuk 3 gambar pertama */
      img.setAttribute("fetchpriority", index < 3 ? "high" : "low");

      copyLazyAttribute(img, "src", [
        "data-src",
        "data-lazy-src",
        "data-original",
        "data-orig-file"
      ]);

      copyLazyAttribute(img, "srcset", [
        "data-srcset",
        "data-lazy-srcset"
      ]);

      copyLazyAttribute(img, "sizes", [
        "data-sizes"
      ]);

      forceLoadPictureSources(img);

      img.classList.remove(
        "lazy",
        "lazyload",
        "lazyloaded",
        "swiper-lazy",
        "elementor-invisible"
      );

      img.style.opacity = "1";
      img.style.visibility = "visible";

      if(typeof img.decode === "function"){
        img.decode().catch(function(){});
      }
    }

    function removeDelayedAnimation(scope){

      const root = scope || document;
      const objects = root.querySelectorAll(
        ".inv-main-stage .inv-object, " +
        ".inv-main-stage .inv-hotspot"
      );

      objects.forEach(function(object){

        object.classList.remove("elementor-invisible");
        object.style.opacity = "1";
        object.style.visibility = "visible";

        /* Hindari object menunggu AOS ketika berada jauh di bawah viewport */
        if(object.hasAttribute("data-aos")){
          object.removeAttribute("data-aos");
          object.removeAttribute("data-aos-delay");
          object.removeAttribute("data-aos-duration");
          object.removeAttribute("data-aos-offset");
          object.classList.remove("aos-init", "aos-animate");
        }

        object.querySelectorAll(".elementor-invisible").forEach(function(child){
          child.classList.remove("elementor-invisible");
          child.style.opacity = "1";
          child.style.visibility = "visible";
        });
      });
    }

    function preloadInvObjects(scope){

      const root = scope || document;
      const images = root.querySelectorAll(objectImageSelector);

      images.forEach(function(img, index){
        forceLoadImage(img, index);
      });

      removeDelayedAnimation(root);
    }

    /* =========================================================
       MODE GELAP / NORMAL MAIN STAGE
    ========================================================= */

    function collectStages(scope){

      const root = scope || document;
      const stages = [];

      if(root.matches && root.matches(".inv-main-stage")){
        stages.push(root);
      }

      if(root.querySelectorAll){
        root.querySelectorAll(".inv-main-stage").forEach(function(stage){
          if(stages.indexOf(stage) === -1){
            stages.push(stage);
          }
        });
      }

      return stages;
    }

    function liftStageContent(stage){

      if(!stage){
        return;
      }

      Array.prototype.forEach.call(stage.children, function(child){

        if(
          !child ||
          child.classList.contains("inv-stage-dark-overlay")
        ){
          return;
        }

        child.classList.add("inv-stage-content-layer");

        let childPosition = "";

        try{
          childPosition = window.getComputedStyle(child).position;
        }catch(error){}

        child.classList.toggle(
          "inv-stage-static-layer",
          !childPosition || childPosition === "static"
        );
      });
    }

    function ensureStageOverlay(stage){

      if(!stage){
        return;
      }

      let darkOverlay = null;

      try{
        darkOverlay = stage.querySelector(
          ":scope > .inv-stage-dark-overlay"
        );
      }catch(error){
        darkOverlay = stage.querySelector(".inv-stage-dark-overlay");
      }

      if(!darkOverlay){
        darkOverlay = document.createElement("span");
        darkOverlay.className = "inv-stage-dark-overlay";
        darkOverlay.setAttribute("aria-hidden", "true");
      }

      if(stage.firstChild !== darkOverlay){
        stage.insertBefore(darkOverlay, stage.firstChild);
      }

      liftStageContent(stage);
    }

    function liftStageObjects(stage){

      if(!stage){
        return;
      }

      stage.querySelectorAll(
        ".inv-object, .inv-hotspot"
      ).forEach(function(object){

        const layer =
          object.closest(".elementor-element") ||
          object.closest(".elementor-widget-container") ||
          object;

        if(layer && layer !== stage){
          layer.classList.add("inv-object-layer");
        }
      });
    }

    function getStageFromControl(control){

      if(!control){
        return null;
      }

      const stageSelector =
        control.getAttribute("data-stage") ||
        control.getAttribute("data-inv-stage");

      if(isValidHashSelector(stageSelector)){
        try{
          const selectedStage = document.querySelector(stageSelector);

          if(
            selectedStage &&
            selectedStage.classList.contains("inv-main-stage")
          ){
            return selectedStage;
          }
        }catch(error){}
      }

      const closestStage = control.closest(".inv-main-stage");

      if(closestStage){
        return closestStage;
      }

      return document.querySelector(".inv-main-stage");
    }

    function syncStageControls(stage){

      if(!stage){
        return;
      }

      const isDark = stage.classList.contains("inv-dark-mode");

      document.querySelectorAll(
        ".inv-mode-toggle, " +
        ".inv-dark-toggle, " +
        ".inv-mode-dark, " +
        ".inv-mode-normal"
      ).forEach(function(control){

        control.classList.add("inv-mode-control");

        if(getStageFromControl(control) !== stage){
          return;
        }

        control.classList.toggle("is-dark", isDark);
        control.setAttribute("aria-pressed", isDark ? "true" : "false");
        control.setAttribute(
          "data-inv-current-mode",
          isDark ? "dark" : "normal"
        );
      });
    }

    function setStageMode(stage, mode){

      if(!stage || !stage.classList.contains("inv-main-stage")){
        return;
      }

      ensureStageOverlay(stage);
      liftStageContent(stage);
      liftStageObjects(stage);

      const makeDark = mode === "dark";

      stage.classList.toggle("inv-dark-mode", makeDark);
      stage.setAttribute(
        "data-inv-theme",
        makeDark ? "dark" : "normal"
      );

      syncStageControls(stage);
    }

    function toggleStageMode(stage){

      if(!stage){
        return;
      }

      const nextMode = stage.classList.contains("inv-dark-mode")
        ? "normal"
        : "dark";

      setStageMode(stage, nextMode);
    }

    function initStageModes(scope){

      collectStages(scope).forEach(function(stage){
        ensureStageOverlay(stage);
        liftStageContent(stage);
        liftStageObjects(stage);

        stage.setAttribute(
          "data-inv-theme",
          stage.classList.contains("inv-dark-mode")
            ? "dark"
            : "normal"
        );

        syncStageControls(stage);
      });

      document.querySelectorAll(
        ".inv-mode-toggle, " +
        ".inv-dark-toggle, " +
        ".inv-mode-dark, " +
        ".inv-mode-normal"
      ).forEach(function(control){
        control.classList.add("inv-mode-control");
      });
    }

    function resolveStage(target){

      if(
        target &&
        target.nodeType === 1 &&
        target.classList.contains("inv-main-stage")
      ){
        return target;
      }

      if(typeof target === "string"){
        try{
          const selected = document.querySelector(target);

          if(
            selected &&
            selected.classList.contains("inv-main-stage")
          ){
            return selected;
          }
        }catch(error){}
      }

      return document.querySelector(".inv-main-stage");
    }

    /*
     * API opsional:
     * InvStageMode.dark("#stage-id")
     * InvStageMode.normal("#stage-id")
     * InvStageMode.toggle("#stage-id")
     */
    window.InvStageMode = {
      dark: function(target){
        setStageMode(resolveStage(target), "dark");
      },
      normal: function(target){
        setStageMode(resolveStage(target), "normal");
      },
      toggle: function(target){
        toggleStageMode(resolveStage(target));
      }
    };

    function refreshInv(scope){
      initHoverLabels(scope);
      preloadInvObjects(scope);
      initStageModes(scope);
    }

    function scheduleRefresh(scope){

      clearTimeout(refreshTimer);

      refreshTimer = setTimeout(function(){
        refreshInv(scope || document);
      }, 60);
    }

    /* Jalankan segera dan ulang saat Elementor selesai memasukkan widget */
    refreshInv(document);

    setTimeout(function(){ refreshInv(document); }, 250);
    setTimeout(function(){ refreshInv(document); }, 700);
    setTimeout(function(){ refreshInv(document); }, 1500);
    setTimeout(function(){ refreshInv(document); }, 3000);

    window.addEventListener("load", function(){
      refreshInv(document);
    }, { once: true });

    /* Pantau object yang ditambahkan belakangan oleh Elementor/lazy widget */
    const observer = new MutationObserver(function(mutations){

      let needsRefresh = false;

      mutations.forEach(function(mutation){
        if(mutation.addedNodes && mutation.addedNodes.length){
          needsRefresh = true;
        }
      });

      if(needsRefresh){
        scheduleRefresh(document);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    /* =========================================================
       POPUP
    ========================================================= */

    function openPopup(selector){

      if(!isValidHashSelector(selector)){
        return;
      }

      let popup = null;

      try{
        popup = document.querySelector(selector);
      }catch(error){
        popup = null;
      }

      if(!popup){
        console.warn("Popup tidak ditemukan:", selector);
        return;
      }

      playPopupSound();

      closePopup(false);

      activePopup = popup;
      activePopup.classList.add("inv-popup-active");
      activePopup.setAttribute("aria-hidden", "false");

      overlay.classList.add("active");
      overlay.setAttribute("aria-hidden", "false");

      body.classList.add("inv-popup-open");
      lockScroll();

      refreshInv(activePopup);
      refreshElementorWidgets(activePopup);
    }

    function closePopup(useDelay){

      if(!activePopup){
        return;
      }

      playCloseSound();

      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");

      if(useDelay){
        setTimeout(clearPopup, 180);
      }else{
        clearPopup();
      }
    }

    function clearPopup(){

      if(activePopup){
        activePopup.classList.remove("inv-popup-active");
        activePopup.setAttribute("aria-hidden", "true");
      }

      activePopup = null;
      body.classList.remove("inv-popup-open");
      unlockScroll();
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
    }

    function refreshElementorWidgets(scope){

      setTimeout(function(){

        window.dispatchEvent(new Event("resize"));

        if(window.elementorFrontend && window.jQuery){
          window.jQuery(scope).find(".elementor-element").each(function(){
            try{
              window.elementorFrontend.elementsHandler.runReadyTrigger(
                window.jQuery(this)
              );
            }catch(error){}
          });
        }

        scope.querySelectorAll(".swiper, .swiper-container").forEach(function(swiperEl){
          if(swiperEl.swiper){
            try{
              swiperEl.swiper.update();
            }catch(error){}
          }
        });

      }, 160);

      setTimeout(function(){
        window.dispatchEvent(new Event("resize"));
        refreshInv(scope);
      }, 420);
    }

    document.addEventListener("click", function(event){

      const modeControl = event.target.closest(
        ".inv-mode-toggle, " +
        ".inv-dark-toggle, " +
        ".inv-mode-dark, " +
        ".inv-mode-normal"
      );

      if(modeControl){
        event.preventDefault();

        const stage = getStageFromControl(modeControl);

        if(modeControl.classList.contains("inv-mode-dark")){
          setStageMode(stage, "dark");
        }else if(modeControl.classList.contains("inv-mode-normal")){
          setStageMode(stage, "normal");
        }else{
          toggleStageMode(stage);
        }

        return;
      }

      const closeBtn = event.target.closest(".inv-popup-close");

      if(closeBtn){
        event.preventDefault();
        closePopup(true);
        return;
      }

      const trigger = event.target.closest(".inv-object, .inv-hotspot");

      if(!trigger){
        return;
      }

      const target = getTriggerTarget(trigger);

      if(target && document.querySelector(target)){
        event.preventDefault();
        openPopup(target);
      }

    });

    overlay.addEventListener("click", function(){
      closePopup(true);
    });

    document.addEventListener("keydown", function(event){
      if(event.key === "Escape"){
        closePopup(true);
      }
    });

  });

})();
