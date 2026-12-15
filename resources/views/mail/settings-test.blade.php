<x-mail::message>
# Your mail settings work

This is a test email from the {{ $siteName }} admin panel. If you are reading it, the website can send emails.

It was sent through **{{ $host }}** using the {{ $source === 'database' ? 'settings saved in the admin panel' : 'settings in the server .env file' }}.

Thanks,<br>
{{ $siteName }}
</x-mail::message>
