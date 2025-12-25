console.log('TEST: Script bắt đầu');
window.testFunction = function () {
    console.log('TEST: Function được gọi');
};
console.log('TEST: Đã export, typeof:', typeof window.testFunction);