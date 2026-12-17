// 测试用 JSX 全局声明：仓库不安装 React 类型依赖，仅用于让 tsc 校验 TSX 样例文件
declare namespace JSX {
    interface Element {
        readonly __jsxElementBrand?: never
    }
    interface IntrinsicElements {
        [elementName: string]: unknown
    }
}

declare const React: {
    createElement: (...args: unknown[]) => JSX.Element
}
