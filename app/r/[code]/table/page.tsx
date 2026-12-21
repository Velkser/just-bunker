import { TableScreen } from '../../../../ui/TableScreen.tsx'

export default async function TablePage({ params }: PageProps<'/r/[code]/table'>) {
  return <TableScreen code={(await params).code.toUpperCase()} />
}
