/* WINemulator — file explorer application */
(function () {
  'use strict';

  Win.wm = Win.wm || {};
  Win.wm.open = Win.wm.open || function (id, options) {
    var w = 640, h = 480;
    if (options) {
      if (options.width) w = options.width;
      if (options.height) h = options.height;
    }
    var title = id === 'explorer' ? 'File Explorer' : id;
    var left = (screen.width - w) / 2;
    var top = (screen.height - h) / 2;
    var win = window.open('about:blank', '_win' + id, 'menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes,width=' + w + ',height=' + h + ',left=' + left + ',top=' + top);
    if (!win) return;
    win.WIN_APPLICATION = 'explorer';
    win.WIN_APP_ID = id;
    win.WIN_APP_OPTIONS = options || {};
    win.document.write('<html><head><title>' + title + '</title>');
    win.document.write('<link rel="stylesheet" href="css/base.css">');
    win.document.write('<link rel="stylesheet" href="css/apps.css">');
    win.document.write('</head><body style="margin:8px;font:11px Tahoma,Arial;background:#f0f0f0"></body></html>');
    win.WIN_APPLICATION = null;
    win.WIN_APP_ID = null;
    win.WIN_APP_OPTIONS = null;
  };

  var ui = Win.ui;

  var main = ui.$('main');

  Win.apps = Win.apps || {};
  Win.apps.explorer = {
    name: 'explorer',
    id: 'explorer',
    mount: function mount(container, win) {
      var self = this;
      var fs = Win.fs;
      var iconFor = fs.iconFor;
      var list = fs.list;
      var resolve = fs.resolve;
      var baseName = fs.baseName;
      var buildEntries = function buildEntries() {
        var current = container.getAttribute('data-path') || 'C:\\';
        var mode = current === '::computer' ? 'computer' : current === '::recycle' ? 'recycle' : 'files';
        var entries = [];
        if (mode === 'computer') {
          var rc = fs.recycleCount();
          entries = [
            { key: 'sys:a', name: '3½ Floppy (A:)', icon: 'floppy', typeName: '3½ Inch Floppy Disk', type: 'special', size: 0, modified: null, action: function () { ui.error('A:\\ is not accessible.\n\nThe device is not ready.', 'My Computer', 'error'); } },
            { key: 'C:\\', name: 'Local Disk (C:)', icon: 'drive', typeName: 'Local Disk', type: 'drive', path: 'C:\\', size: 0, modified: (resolve('C:\\') || {}).modified, action: function () { navigate('C:\\'); } },
            { key: 'C:\\My Documents', name: 'My Documents', icon: 'documents', typeName: 'File Folder', type: 'dir', path: 'C:\\My Documents', size: 0, modified: (resolve('C:\\My Documents') || {}).modified, action: function () { navigate('C:\\My Documents'); } },
            { key: 'C:\\WINDOWS\\Desktop', name: 'Desktop', icon: 'folder', typeName: 'File Folder', type: 'dir', path: 'C:\\WINDOWS\\Desktop', size: 0, modified: (resolve('C:\\WINDOWS\\Desktop') || {}).modified, action: function () { navigate('C:\\WINDOWS\\Desktop'); } },
            { key: 'C:\\My Documents\\Art', name: 'My Pictures', icon: 'image', typeName: 'File Folder', type: 'dir', path: 'C:\\My Documents\\Art', size: 0, modified: (resolve('C:\\My Documents\\Art') || {}).modified, action: function () { navigate('C:\\My Documents\\Art'); } },
            { key: 'sys:control', name: 'Control Panel', icon: 'settings', typeName: 'System Folder', type: 'special', size: 0, modified: null, action: function () { Win.wm.open('settings'); } },
            { key: '::recycle', name: 'Recycle Bin', icon: rc ? 'recycle-full' : 'recycle', typeName: 'System Folder', type: 'special', size: 0, modified: null, action: function () { navigate('::recycle'); } }
          ];
        } else if (mode === 'recycle') {
          entries = fs.recycleList().map(function (r) {
            return { key: r.id, name: r.name, icon: 'file', typeName: r.type === 'dir' ? 'File Folder' : (r.kind || 'file'), type: 'special', size: r.size, modified: r.deletedAt, action: function () { restore(r.id); } };
          });
        } else {
          entries = list(current).map(function (e) {
            e.key = e.path;
            return e;
          });
        }
        return entries;
      };

      var sortEntries = function sortEntries() {
        var entries = buildEntries();
        var sort = { key: 'name', descending: false };
        if (sort.key === 'size') {
          entries.sort(function (a, b) { return (a.size || 0) - (b.size || 0); });
        } else if (sort.key === 'date') {
          entries.sort(function (a, b) { return (a.modified || 0) - (b.modified || 0); });
        } else if (sort.key === 'type') {
          entries.sort(function (a, b) { return (a.typeName || '').localeCompare(b.typeName || ''); });
        } else {
          entries.sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }); });
        }
        if (sort.descending) entries.reverse();
        return entries;
      };

      var navigate = function navigate(path) {
        if (path === '::recycle') {
          container.setAttribute('data-mode', 'recycle');
          container.setAttribute('data-path', '::recycle');
        } else if (path === '::computer') {
          container.setAttribute('data-mode', 'computer');
          container.setAttribute('data-path', '::computer');
        } else {
          container.setAttribute('data-mode', 'files');
          container.setAttribute('data-path', path);
        }
        render();
      };

      var render = function render() {
        var entries = sortEntries();
        var html = '<div style="height:100%"><div style="overflow:auto;height:100%">';
        entries.forEach(function (e) {
          var sizeStyle = '';
          if (e.size && e.size > 1024) sizeStyle = ' style="padding-left: ' + Math.round(e.size / 1024) + 'px"';
          var modDate = e.modified ? new Date(e.modified).toLocaleDateString() : '';
          var typeClass = e.icon || 'file';
          html += '<div class="win-file" onclick="Win.apps.explorer.selectEntry(' + e.key + ')" onmouseover="this.style.background=\\'#e0e0e0\\'" onmouseout="this.style.background=\\'transparent\\'">';
          html += '<div class="win-icon ' + (e.icon || typeClass) + '"' + sizeStyle + '></div>';
          html += '<div class="win-name">' + e.name + '</div>';
          if (e.size > 0) html += '<div class="win-size">' + e.size + ' bytes</div>';
          if (modDate) html += '<div class="win-date">' + modDate + '</div>';
          html += '</div>';
        });
        html += '</div></div>';
        container.innerHTML = html;
      };

      var selectEntry = function selectEntry(key) {
        var entry = entries.find(function (e) { return e.key === key; });
        if (!entry) return;
        if (entry.type === 'dir') {
          navigate(entry.path);
        } else if (entry.type === 'file') {
          var content = resolve(entry.path);
          if (content && content.type === 'file' && content.content) {
            var text = String(content.content).replace(/\r\n/g, '\n');
            ui.info('File: ' + entry.path + '\n\n' + text, entry.name);
          } else {
            ui.info('Opening: ' + entry.path);
          }
        }
      };

      var entries = buildEntries();
      render();

      container.addEventListener('click', function (e) {
        var target = e.target.closest('.win-file');
        if (!target) return;
        var index = Array.prototype.indexOf.call(target.parentNode.children, target);
        if (index >= 0 && index < entries.length) {
          selectEntry(entries[index].key);
        }
      });

      win.WIN_APPLICATION = 'explorer';
      win.WIN_APP_ID = 'explorer';
      win.WIN_APP_OPTIONS = {};
    }
  };
})();