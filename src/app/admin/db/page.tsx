import { redirect } from 'next/navigation';

const DbPage = async () => {
    redirect('admin/dashboard');
}


export default DbPage;