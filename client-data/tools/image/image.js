/**
 *                        WHITEBOPHIR
 *********************************************************
 * @licstart  The following is the entire license notice for the
 *  JavaScript code in this page.
 *
 * Copyright (C) 2026  153b.wiki
 *
 * The JavaScript code in this page is free software: you can
 * redistribute it and/or modify it under the terms of the GNU
 * General Public License (GNU GPL) as published by the Free Software
 * Foundation, either version 3 of the License, or (at your option)
 * any later version.  The code is distributed WITHOUT ANY WARRANTY;
 * without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE.  See the GNU GPL for more details.
 *
 * As additional permission under GNU GPL version 3 section 7, you
 * may distribute non-source (e.g., minimized or compacted) forms of
 * that code without the copy of the GNU GPL normally required by
 * section 4, provided you include this license notice and a URL
 * through which recipients can access the Corresponding Source.
 *
 * @licend
 */

(function imageTool() {
  // Code isolation

  var svg = Tools.svg;
  var drawingArea = Tools.drawingArea;
  var pendingPoint = null;
  var dropInitialized = false;

  function getEventPoint(evt) {
    var pageX = evt.pageX != null ? evt.pageX : evt.clientX + window.scrollX;
    var pageY = evt.pageY != null ? evt.pageY : evt.clientY + window.scrollY;
    return {
      x: pageX / Tools.getScale(),
      y: pageY / Tools.getScale(),
    };
  }

  function createImageElement(data) {
    var elem = svg.getElementById(data.id) || Tools.createSVGElement("image");
    elem.id = data.id;
    elem.setAttribute("class", "board-image");
    elem.setAttribute("x", data.x || 0);
    elem.setAttribute("y", data.y || 0);
    if (data.width != null) elem.setAttribute("width", data.width);
    if (data.height != null) elem.setAttribute("height", data.height);
    if (data.opacity != null) elem.setAttribute("opacity", data.opacity);
    if (data.href) {
      elem.setAttribute("href", data.href);
      elem.setAttributeNS("http://www.w3.org/1999/xlink", "href", data.href);
    }
    elem.setAttribute("preserveAspectRatio", "none");
    drawingArea.appendChild(elem);
    return elem;
  }

  function updateImageElement(elem, data) {
    if (data.x != null) elem.setAttribute("x", data.x);
    if (data.y != null) elem.setAttribute("y", data.y);
    if (data.width != null) elem.setAttribute("width", data.width);
    if (data.height != null) elem.setAttribute("height", data.height);
    if (data.opacity != null) elem.setAttribute("opacity", data.opacity);
    if (data.href) {
      elem.setAttribute("href", data.href);
      elem.setAttributeNS("http://www.w3.org/1999/xlink", "href", data.href);
    }
  }

  function draw(data) {
    switch (data.type) {
      case "image":
        createImageElement(data);
        break;
      case "update":
        var elem = svg.getElementById(data.id);
        if (!elem) {
          createImageElement(data);
          return;
        }
        updateImageElement(elem, data);
        break;
      default:
        console.error("Image tool: unknown message", data);
    }
  }

  function insertImageAt(file, point) {
    if (!file || !file.type || !file.type.startsWith("image/")) return;

    var reader = new FileReader();
    reader.onload = function (evt) {
      var dataUrl = evt.target.result;
      var img = new Image();
      img.onload = function () {
        var maxSize = 800;
        var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        var w = Math.max(1, img.width * scale);
        var h = Math.max(1, img.height * scale);
        var x = Math.max(0, point.x - w / 2);
        var y = Math.max(0, point.y - h / 2);
        Tools.drawAndSend({
          type: "image",
          id: Tools.generateUID("i"),
          x: x,
          y: y,
          width: w,
          height: h,
          href: dataUrl,
          opacity: Tools.getOpacity(),
        }, imageTool);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  var fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.style.display = "none";
  document.body.appendChild(fileInput);

  fileInput.addEventListener("change", function () {
    if (!fileInput.files || !fileInput.files[0]) return;
    var point = pendingPoint || {
      x: svg.width.baseVal.value / 2,
      y: svg.height.baseVal.value / 2,
    };
    insertImageAt(fileInput.files[0], point);
    pendingPoint = null;
    fileInput.value = "";
  });

  function press(x, y, evt) {
    evt.preventDefault();
    pendingPoint = { x: x, y: y };
    fileInput.click();
  }

  function initDrop() {
    if (dropInitialized) return;
    dropInitialized = true;
    Tools.board.addEventListener("dragover", function (evt) {
      evt.preventDefault();
    });
    Tools.board.addEventListener("drop", function (evt) {
      evt.preventDefault();
      if (!evt.dataTransfer || !evt.dataTransfer.files) return;
      var file = evt.dataTransfer.files[0];
      var point = getEventPoint(evt);
      insertImageAt(file, point);
    });
  }

  var imageTool = {
    name: "Image",
    shortcut: "i",
    listeners: {
      press: press,
    },
    draw: draw,
    mouseCursor: "copy",
    icon: "tools/image/icon.svg",
    stylesheet: "tools/image/image.css",
  };

  Tools.add(imageTool);
  initDrop();
})();
