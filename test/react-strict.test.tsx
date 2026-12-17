interface StrictReactCardProps {
    title: string
}

function StrictReactCard({ title }: StrictReactCardProps) {
    return <div>{title}</div>
}

export function renderStrictReactCard(title: string): JSX.Element {
    return <StrictReactCard title={title} />
}

interface StrictReactPayload {
    title: string
    nested: {
        value: string
        execute: () => string
    }
}

async function fetchStrictPayload(): Promise<any> {
    return {
        title: 'React strict mode',
        nested: {
            value: 'strict payload',
            execute() {
                return 'done'
            },
        },
    }
}

export async function runReactStrictDemo(): Promise<StrictReactPayload> {
    const payload: any = await fetchStrictPayload()

    fetchStrictPayload()

    console.info(payload.nested.value)
    console.info(payload.nested.execute())

    return payload
}
